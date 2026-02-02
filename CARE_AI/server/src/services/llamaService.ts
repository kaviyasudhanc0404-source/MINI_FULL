import Groq from 'groq-sdk';

const GROQ_API_KEY = process.env.GROQ_API_KEY || '';
const groq = new Groq({ apiKey: GROQ_API_KEY });

export class GeminiService {
  private model = 'llama-3.1-8b-instant';

  // General chat functionality for both patients and doctors
  async generateChatResponse(message: string, userRole: 'patient' | 'doctor'): Promise<string> {
    try {
      const systemPrompt = userRole === 'patient' 
        ? `You are a compassionate medical assistant helping patients understand their health concerns. 
           Provide clear, supportive guidance while always recommending professional medical consultation for serious issues.
           Keep responses concise and easy to understand.`
        : `You are an AI assistant helping healthcare professionals with medical information and decision support.
           Provide evidence-based information while acknowledging the limits of AI assistance.
           Keep responses professional and clinically relevant.`;

      const chatCompletion = await groq.chat.completions.create({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message }
        ],
        model: this.model,
        temperature: 0.7,
        max_tokens: 1024,
      });

      return chatCompletion.choices[0]?.message?.content || 'I apologize, but I could not generate a response. Please try again.';
    } catch (error) {
      console.error('Error in generateChatResponse:', error);
      throw new Error('Failed to generate response. Please try again later.');
    }
  }

  // Analyze skin condition image
  async analyzeSkinCondition(imageBase64: string, symptoms?: string): Promise<string> {
    try {
      const analysisPrompt = `You are a medical AI assistant analyzing a skin condition.
        ${symptoms ? `Patient-reported symptoms: ${symptoms}` : ''}
        
        Based on the image, provide:
        1. Visible characteristics
        2. Possible conditions (with disclaimer)
        3. Recommended actions
        
        Always include: "⚠️ This is NOT a medical diagnosis. Consult a dermatologist for proper evaluation."`;

      const chatCompletion = await groq.chat.completions.create({
        messages: [
          { role: 'system', content: 'You are a medical imaging AI assistant.' },
          { role: 'user', content: analysisPrompt }
        ],
        model: this.model,
        temperature: 0.5,
        max_tokens: 1500,
      });

      return chatCompletion.choices[0]?.message?.content || 'Unable to analyze the image. Please try again.';
    } catch (error) {
      console.error('Error in analyzeSkinCondition:', error);
      throw new Error('Failed to analyze skin condition. Please try again later.');
    }
  }

  // Get medical information
  async getMedicalInfo(query: string, context?: string): Promise<string> {
    try {
      const infoPrompt = `${context || 'Provide medical information about:'} ${query}
        
        Requirements:
        - Evidence-based information
        - Clear and accessible language
        - Include relevant warnings
        - Cite reliability limitations`;

      const chatCompletion = await groq.chat.completions.create({
        messages: [
          { role: 'system', content: 'You are a medical information assistant providing evidence-based health information.' },
          { role: 'user', content: infoPrompt }
        ],
        model: this.model,
        temperature: 0.6,
        max_tokens: 2000,
      });

      return chatCompletion.choices[0]?.message?.content || 'Could not retrieve medical information. Please try again.';
    } catch (error) {
      console.error('Error in getMedicalInfo:', error);
      throw new Error('Failed to retrieve medical information. Please try again later.');
    }
  }

  // Doctor assistance for diagnosis support
  async provideDiagnosisSupport(
    patientHistory: string,
    symptoms: string,
    testResults?: string
  ): Promise<string> {
    try {
      const diagnosticPrompt = `Clinical Case Review:
        
        Patient History: ${patientHistory}
        Current Symptoms: ${symptoms}
        ${testResults ? `Test Results: ${testResults}` : ''}
        
        Provide:
        1. Differential diagnoses to consider
        2. Recommended additional tests
        3. Treatment considerations
        4. Red flags to monitor
        
        Note: This is decision support only. Clinical judgment is essential.`;

      const chatCompletion = await groq.chat.completions.create({
        messages: [
          { role: 'system', content: 'You are a clinical decision support AI assisting healthcare professionals.' },
          { role: 'user', content: diagnosticPrompt }
        ],
        model: this.model,
        temperature: 0.4,
        max_tokens: 2500,
      });

      return chatCompletion.choices[0]?.message?.content || 'Unable to provide diagnosis support. Please try again.';
    } catch (error) {
      console.error('Error in provideDiagnosisSupport:', error);
      throw new Error('Failed to provide diagnosis support. Please try again later.');
    }
  }

  // Generate treatment recommendations
  async generateTreatmentPlan(
    diagnosis: string,
    patientProfile: string,
    allergies?: string[]
  ): Promise<string> {
    try {
      const treatmentPrompt = `Treatment Planning:
        
        Diagnosis: ${diagnosis}
        Patient Profile: ${patientProfile}
        ${allergies && allergies.length > 0 ? `Known Allergies: ${allergies.join(', ')}` : 'No known allergies'}
        
        Provide:
        1. First-line treatment options
        2. Alternative approaches
        3. Monitoring parameters
        4. Patient education points
        5. Follow-up recommendations
        
        Consider: contraindications, drug interactions, and patient-specific factors.`;

      const chatCompletion = await groq.chat.completions.create({
        messages: [
          { role: 'system', content: 'You are a clinical AI assistant helping with treatment planning.' },
          { role: 'user', content: treatmentPrompt }
        ],
        model: this.model,
        temperature: 0.5,
        max_tokens: 3000,
      });

      return chatCompletion.choices[0]?.message?.content || 'Unable to generate treatment plan. Please try again.';
    } catch (error) {
      console.error('Error in generateTreatmentPlan:', error);
      throw new Error('Failed to generate treatment plan. Please try again later.');
    }
  }
}

export const geminiService = new GeminiService();
