import { Router } from 'express';
import { geminiService } from '../services/llamaService';

const router = Router();

// General chat endpoint for both doctors and patients
router.post('/chat', async (req, res) => {
  try {
    const { message, role } = req.body;
    
    if (!message) {
      return res.status(400).json({ message: 'Message is required' });
    }

    // Determine user role (default to patient if not specified)
    const userRole = role === 'doctor' ? 'doctor' : 'patient';
    
    const response = await geminiService.generateChatResponse(message, userRole);
    
    return res.json({ response });
  } catch (error) {
    console.error('Chat error:', error);
    return res.status(500).json({ 
      message: 'Failed to generate response',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Symptom analysis endpoint for patients
router.post('/analyze-symptoms', async (req, res) => {
  try {
    const { symptoms } = req.body;
    
    if (!symptoms) {
      return res.status(400).json({ message: 'Symptoms are required' });
    }

    const analysis = await geminiService.analyzeSymptoms(symptoms);
    
    return res.json(analysis);
  } catch (error) {
    console.error('Symptom analysis error:', error);
    return res.status(500).json({ 
      message: 'Failed to analyze symptoms',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Medical question endpoint for doctors
router.post('/medical-question', async (req, res) => {
  try {
    const { question, patientContext } = req.body;
    
    if (!question) {
      return res.status(400).json({ message: 'Question is required' });
    }

    const response = await geminiService.answerMedicalQuestion(question, patientContext);
    
    return res.json({ response });
  } catch (error) {
    console.error('Medical question error:', error);
    return res.status(500).json({ 
      message: 'Failed to answer medical question',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Treatment suggestions endpoint for doctors
router.post('/treatment-suggestions', async (req, res) => {
  try {
    const { diagnosis, patientInfo } = req.body;
    
    if (!diagnosis) {
      return res.status(400).json({ message: 'Diagnosis is required' });
    }

    const response = await geminiService.suggestTreatment(
      diagnosis, 
      patientInfo || 'No additional patient information provided'
    );
    
    return res.json({ response });
  } catch (error) {
    console.error('Treatment suggestion error:', error);
    return res.status(500).json({ 
      message: 'Failed to generate treatment suggestions',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;
