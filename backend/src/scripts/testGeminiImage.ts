import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env.js';
import fs from 'fs';

async function testGeminiImageAnalysis() {
  console.log('🧪 Testing Gemini Image Analysis...\n');

  if (!env.geminiApiKey) {
    console.error('❌ GEMINI_API_KEY is not configured in .env file');
    return;
  }

  console.log('✅ GEMINI_API_KEY found:', env.geminiApiKey.substring(0, 10) + '...');

  try {
    const gemini = new GoogleGenerativeAI(env.geminiApiKey);
    const model = gemini.getGenerativeModel({ 
      model: 'gemini-2.5-flash'
    });

    console.log('✅ Gemini client initialized with model: gemini-2.5-flash\n');

    // Create a simple test image (1x1 red pixel PNG in base64)
    const testImageBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';

    console.log('📝 Test image prepared (1x1 pixel PNG)');
    console.log('🔄 Sending test request to Gemini API...\n');

    const result = await model.generateContent([
      'What do you see in this image? Describe it briefly.',
      {
        inlineData: {
          data: testImageBase64,
          mimeType: 'image/png'
        }
      }
    ]);

    const response = result.response.text();
    console.log('✅ SUCCESS! Gemini API is working correctly!\n');
    console.log('📄 Response:', response);
    console.log('\n✨ The chatbot image upload should now work properly.');

  } catch (error: any) {
    console.error('❌ FAILED! Error testing Gemini API:');
    console.error('Error message:', error.message);
    console.error('Error details:', {
      code: error.code,
      status: error.status,
      statusText: error.statusText
    });
    
    if (error.message.includes('API key')) {
      console.error('\n💡 Tip: Check if your GEMINI_API_KEY is valid at: https://aistudio.google.com/app/apikey');
    }
    
    if (error.message.includes('model')) {
      console.error('\n💡 Tip: The model "gemini-1.5-flash" might not be available. Try "gemini-pro-vision" instead.');
    }
  }
}

testGeminiImageAnalysis();
