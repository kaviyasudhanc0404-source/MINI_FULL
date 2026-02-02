import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env.js';

async function listModels() {
  console.log('📋 Listing available Gemini models...\n');

  if (!env.geminiApiKey) {
    console.error('❌ GEMINI_API_KEY is not configured');
    return;
  }

  try {
    const gemini = new GoogleGenerativeAI(env.geminiApiKey);
    
    // Try to list models
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + env.geminiApiKey);
    const data = await response.json();
    
    if (data.models) {
      console.log('✅ Available models:\n');
      data.models.forEach((model: any) => {
        console.log(`  • ${model.name}`);
        console.log(`    Display name: ${model.displayName}`);
        console.log(`    Supported methods: ${model.supportedGenerationMethods?.join(', ')}`);
        console.log('');
      });
    } else {
      console.log('Response:', data);
    }
  } catch (error: any) {
    console.error('❌ Error:', error.message);
  }
}

listModels();
