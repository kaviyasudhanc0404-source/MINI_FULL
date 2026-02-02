import Groq from 'groq-sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env.js';

type UrgencyLevel = 'low' | 'medium' | 'high';
type ChatRole = 'patient' | 'doctor';
type ChatMessage = {
  role: 'system' | 'user' | 'assistant';
  content: string;
};

type ConversationTurn = {
  role: 'user' | 'assistant';
  content: string;
};

export type SymptomAnalysisResult = {
  analysis: string;
  suggestedSpecializations: string[];
  urgencyLevel: UrgencyLevel;
  probableConditions?: string[];
  rawModelOutput?: string;
};

export type DoctorSymptomAnalysisResult = {
  summary: string;
  differentialDiagnosis: string[];
  keyConsiderations?: string[];
  diagnosticWorkup: string[];
  treatmentRecommendations: string[];
  followUpRecommendations?: string[];
  redFlags?: string[];
  urgencyLevel: UrgencyLevel;
  rawModelOutput?: string;
};

let groqClient: Groq | null = null;
let geminiClient: GoogleGenerativeAI | null = null;

function getGroqClient(): Groq {
  if (!env.groqApiKey) {
    throw new Error('GROQ_API_KEY is not configured. Set it in your backend .env file.');
  }

  if (!groqClient) {
    groqClient = new Groq({ apiKey: env.groqApiKey });
  }

  return groqClient;
}

function getGeminiClient(): GoogleGenerativeAI {
  if (!env.geminiApiKey) {
    throw new Error('GEMINI_API_KEY is not configured.');
  }

  if (!geminiClient) {
    geminiClient = new GoogleGenerativeAI(env.geminiApiKey);
  }

  return geminiClient;
}

async function createCompletion(messages: ChatMessage[], {
  temperature = 0.4,
  maxTokens = 900,
}: { temperature?: number; maxTokens?: number } = {}): Promise<string> {
  // Use Groq for all text-based completions
  console.log('🔄 Using Groq Llama for text completion');
  const client = getGroqClient();
  const completion = await client.chat.completions.create({
    model: env.groqModel,
    messages,
    temperature,
    max_tokens: maxTokens,
  });

  return completion.choices?.[0]?.message?.content?.trim() ?? '';
}

function safeUrgencyLevel(value: unknown): UrgencyLevel {
  if (value === 'high' || value === 'low' || value === 'medium') {
    return value;
  }
  return 'medium';
}

function extractJsonFragment(text: string): any | null {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    return null;
  }

  try {
    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    console.error('Failed to parse Groq JSON response:', error);
    return null;
  }
}

// Helper function to convert items (strings or objects) to readable text
function itemToString(item: unknown): string {
  if (typeof item === 'string') {
    return item;
  }
  if (typeof item === 'object' && item !== null) {
    // Extract all string values from the object and join them
    const values = Object.values(item).filter(v => typeof v === 'string' && v.trim().length > 0);
    return values.join(': ');
  }
  return String(item);
}

export async function analyzeSymptoms(symptoms: string): Promise<SymptomAnalysisResult> {
  const systemPrompt: ChatMessage = {
    role: 'system',
    content:
      'You are a clinical decision support assistant. Analyze the symptoms and medical context provided. If previous analysis or conditions are mentioned, use that information. Respond strictly in JSON without extra commentary.',
  };
  const userPrompt: ChatMessage = {
    role: 'user',
    content: `Analyze the patient's symptoms and any previous medical context. Respond ONLY with JSON in this exact format:
{
  "analysis": "Brief clinical interpretation based on symptoms and any previous conditions mentioned",
  "suggestedSpecializations": ["Specialist 1", "Specialist 2"],
  "urgencyLevel": "low|medium|high",
  "probableConditions": ["Condition A", "Condition B"]
}

Available specializations: Cardiology, Dermatology, Neurology, Orthopedics, Pediatrics, General Medicine, Psychiatry, Gynecology, Ophthalmology, ENT, Endocrinology, Gastroenterology, Pulmonology, Rheumatology, Urology, Oncology, Emergency Medicine

Patient input: ${symptoms}

IMPORTANT: 
- If "Previous analysis:" is mentioned in the input, use those predicted conditions to recommend appropriate specialists
- If the patient is asking for doctor recommendations after a diagnosis, suggest specialists for the diagnosed condition
- Keep analysis brief and relevant to what the patient is asking
- Only suggest specializations that match the symptoms or previously mentioned conditions
- If no specific specialty is clear, use "General Medicine"`,
  };

  const raw = await createCompletion([systemPrompt, userPrompt], { temperature: 0.25, maxTokens: 700 });
  const parsed = extractJsonFragment(raw);

  if (parsed) {
    const analysis = typeof parsed.analysis === 'string' && parsed.analysis.trim().length > 0
      ? parsed.analysis.trim()
      : 'Unable to generate analysis for the provided symptoms. Please consult a clinician.';

    const specializations = Array.isArray(parsed.suggestedSpecializations)
      ? parsed.suggestedSpecializations.map((spec: unknown) => String(spec)).filter(Boolean)
      : [];

    return {
      analysis,
      suggestedSpecializations: specializations.length > 0 ? specializations : ['General Medicine'],
      urgencyLevel: safeUrgencyLevel(parsed.urgencyLevel),
      probableConditions: Array.isArray(parsed.probableConditions)
        ? parsed.probableConditions.map((condition: unknown) => String(condition)).filter(Boolean)
        : undefined,
      rawModelOutput: raw,
    };
  }

  return {
    analysis: raw || 'The AI service could not analyze the symptoms right now. Please try again shortly.',
    suggestedSpecializations: ['General Medicine'],
    urgencyLevel: 'medium',
    rawModelOutput: raw,
  };
}

export async function analyzeImageWithSymptoms(
  imageBase64: string,
  userMessage?: string,
  role: ChatRole = 'patient'
): Promise<string> {
  if (!env.geminiApiKey) {
    throw new Error('Image analysis requires Gemini API. Please configure GEMINI_API_KEY.');
  }

  try {
    console.log('🖼️ Starting image analysis with Gemini...');
    const gemini = getGeminiClient();
    const model = gemini.getGenerativeModel({ 
      model: 'gemini-2.5-flash'
    });

    // Remove data URL prefix if present and detect mime type
    let base64Data = imageBase64;
    let mimeType = 'image/jpeg'; // default
    
    // Check if it has a data URL prefix
    const dataUrlMatch = imageBase64.match(/^data:(image\/\w+);base64,(.+)$/);
    if (dataUrlMatch) {
      mimeType = dataUrlMatch[1]; // Extract mime type (e.g., 'image/jpeg', 'image/png')
      base64Data = dataUrlMatch[2]; // Extract base64 data
      console.log('📝 Detected mime type:', mimeType);
    } else {
      // If no prefix, just remove common prefix patterns
      base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '');
    }
    
    console.log('📝 Image data prepared, length:', base64Data.length);

    const systemPrompt = role === 'doctor'
      ? 'You are a medical AI assistant helping doctors analyze patient images. Provide detailed clinical observations, differential diagnoses, and recommended diagnostic workup.'
      : 'You are a helpful medical AI assistant. Analyze the uploaded medical/health image and provide clear, structured information. Always include:\n1. What you observe in the image\n2. Possible conditions (if applicable)\n3. Recommendation to consult appropriate healthcare professional.\n\nFormat your response to clearly list any predicted conditions.';

    const prompt = userMessage 
      ? `${systemPrompt}\n\nUser message: ${userMessage}\n\nPlease analyze the image and provide relevant medical insights.`
      : `${systemPrompt}\n\nPlease analyze this medical/health image and provide insights.`;

    console.log('🔄 Sending request to Gemini API...');
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Data,
          mimeType: mimeType
        }
      }
    ]);

    const response = result.response.text();
    console.log('✅ Image analyzed successfully with Gemini 2.5 Flash');
    return response.trim();
  } catch (error: any) {
    console.error('❌ Image analysis failed:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      code: error.code
    });
    throw new Error(`Failed to analyze image: ${error.message}`);
  }
}

export async function analyzeDoctorSymptoms(
  symptoms: string,
  patientContext?: string,
): Promise<DoctorSymptomAnalysisResult> {
  const systemPrompt: ChatMessage = {
    role: 'system',
    content:
      'You are an advanced clinical decision support assistant for physicians. Provide comprehensive, evidence-based analysis with clear structure. Use professional medical terminology while maintaining readability.',
  };

  const contextBlock = patientContext && patientContext.trim().length > 0 ? `\n\nPatient context:\n${patientContext}` : '';

  const userPrompt: ChatMessage = {
    role: 'user',
    content: `Analyze this clinical presentation and respond ONLY with JSON in the format:
{
  "summary": "Comprehensive clinical synthesis with key findings and patient presentation overview",
  "differentialDiagnosis": ["Primary Diagnosis with brief reasoning", "Secondary Diagnosis with reasoning", "Additional differential"],
  "keyConsiderations": ["Important clinical consideration with rationale", "Additional key point"],
  "diagnosticWorkup": ["Specific test or procedure with clinical justification", "Additional diagnostic step"],
  "treatmentRecommendations": ["First-line treatment with dosage/protocol", "Alternative treatment option", "Supportive care measures"],
  "followUpRecommendations": ["Specific follow-up timeline and parameters", "Monitoring recommendations"],
  "redFlags": ["Critical warning sign requiring immediate attention", "Additional red flag"],
  "urgencyLevel": "low|medium|high"
}

IMPORTANT: Provide detailed, actionable information in each field. Each differential diagnosis should include brief clinical reasoning. Treatment recommendations should include specific medications/interventions where appropriate.

Symptoms: ${symptoms}${contextBlock}`,
  };

  const raw = await createCompletion([systemPrompt, userPrompt], {
    temperature: 0.3,
    maxTokens: 1200,
  });

  const parsed = extractJsonFragment(raw);

  if (parsed) {
    const summary = typeof parsed.summary === 'string' && parsed.summary.trim().length > 0
      ? parsed.summary.trim()
      : 'Clinical summary unavailable. Reassess the presentation.';

    const differentialDiagnosis = Array.isArray(parsed.differentialDiagnosis)
      ? parsed.differentialDiagnosis.map(itemToString).filter(Boolean)
      : [];

    const keyConsiderations = Array.isArray(parsed.keyConsiderations)
      ? parsed.keyConsiderations.map(itemToString).filter(Boolean)
      : undefined;

    const diagnosticWorkup = Array.isArray(parsed.diagnosticWorkup)
      ? parsed.diagnosticWorkup.map(itemToString).filter(Boolean)
      : [];

    const treatmentRecommendations = Array.isArray(parsed.treatmentRecommendations)
      ? parsed.treatmentRecommendations.map(itemToString).filter(Boolean)
      : [];

    const followUpRecommendations = Array.isArray(parsed.followUpRecommendations)
      ? parsed.followUpRecommendations.map(itemToString).filter(Boolean)
      : undefined;

    const redFlags = Array.isArray(parsed.redFlags)
      ? parsed.redFlags.map(itemToString).filter(Boolean)
      : undefined;

    return {
      summary,
      differentialDiagnosis,
      keyConsiderations,
      diagnosticWorkup,
      treatmentRecommendations,
      followUpRecommendations,
      redFlags,
      urgencyLevel: safeUrgencyLevel(parsed.urgencyLevel),
      rawModelOutput: raw,
    };
  }

  return {
    summary: raw || 'AI service could not synthesize the presentation. Please try again.',
    differentialDiagnosis: [],
    diagnosticWorkup: [],
    treatmentRecommendations: [],
    urgencyLevel: 'medium',
    rawModelOutput: raw,
  };
}

export async function generateChatResponse(
  message: string,
  role: ChatRole,
  context?: string,
  history?: ConversationTurn[],
  imageBase64?: string
): Promise<string> {
  // If image is provided, use image analysis
  if (imageBase64) {
    return analyzeImageWithSymptoms(imageBase64, message, role);
  }

  const systemPrompt: ChatMessage = {
    role: 'system',
    content:
      role === 'doctor'
        ? 'You are an evidence-based AI medical copilot for physicians. Provide structured, clinically relevant insights, cite key considerations, and encourage the clinician to apply their judgment.'
        : 'You are a compassionate AI health assistant for patients. Review the conversation history carefully. If a disease or condition was previously mentioned or predicted, use that context to answer follow-up questions. Provide ONLY direct, concise answers to the patient\'s specific question. Do NOT recommend doctors or specialists - the system will handle that separately. Focus on answering what the patient asked. Keep responses brief and contextually relevant to previous messages.',
  };

  const contextBlock = context && context.trim().length > 0 ? `\n\nPatient context:\n${context}` : '';

  const historyMessages: ChatMessage[] = Array.isArray(history)
    ? history
        .map((turn) => {
          if (!turn || typeof turn.content !== 'string') {
            return null;
          }
          const role = turn.role === 'assistant' ? 'assistant' : 'user';
          return {
            role,
            content: turn.content,
          } as ChatMessage;
        })
        .filter((msg): msg is ChatMessage => Boolean(msg))
    : [];

  const userPrompt: ChatMessage = {
    role: 'user',
    content: `Message: ${message}${contextBlock}\n\nRespond with useful, actionable information.`,
  };

  const raw = await createCompletion([systemPrompt, ...historyMessages, userPrompt], {
    temperature: role === 'doctor' ? 0.35 : 0.55,
    maxTokens: 900,
  });

  return raw || 'I could not generate a response right now. Please try again.';
}

export async function answerMedicalQuestion(question: string, patientContext?: string): Promise<string> {
  const systemPrompt: ChatMessage = {
    role: 'system',
    content:
      'You are an advanced clinical decision support assistant. Provide evidence-informed, structured answers for medical professionals. Include cautions and follow-up considerations.',
  };

  const contextBlock = patientContext && patientContext.trim().length > 0 ? `\n\nPatient context:\n${patientContext}` : '';

  const userPrompt: ChatMessage = {
    role: 'user',
    content: `Medical question: ${question}${contextBlock}\n\nStructure the answer with concise sections and emphasize clinical judgment.`,
  };

  const raw = await createCompletion([systemPrompt, userPrompt], { temperature: 0.3, maxTokens: 1000 });
  return raw || 'I was unable to formulate guidance at this time. Please try again.';
}

export async function suggestTreatment(diagnosis: string, patientInfo: string): Promise<string> {
  const systemPrompt: ChatMessage = {
    role: 'system',
    content:
      'You are an AI assistant for clinicians, helping craft treatment plans. Highlight first-line care, alternatives, monitoring, and red flags. Always defer final decisions to the clinician.',
  };

  const infoBlock = patientInfo && patientInfo.trim().length > 0 ? `\n\nPatient information:\n${patientInfo}` : '';

  const userPrompt: ChatMessage = {
    role: 'user',
    content: `Condition: ${diagnosis}${infoBlock}\n\nOutline management options and follow-up recommendations.`,
  };

  const raw = await createCompletion([systemPrompt, userPrompt], { temperature: 0.35, maxTokens: 1000 });
  return raw || 'Treatment guidance is unavailable right now. Please retry after a moment.';
}


