import { analyzeImageWithSymptoms } from '../services/healthAssistantService.js';
import * as fs from 'fs';
import * as path from 'path';

async function main() {
  console.log('🧪 Testing Gemini Image Analysis\n');

  // Create a simple test image (1x1 red pixel as base64)
  const testImageBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';
  
  console.log('Test 1: Analyzing image with text message');
  console.log('==========================================');
  try {
    const result = await analyzeImageWithSymptoms(
      `data:image/png;base64,${testImageBase64}`,
      'What do you see in this image? Can you describe any medical concerns?',
      'patient'
    );
    console.log('Response:', result);
    console.log('✅ Image analysis working\n');
  } catch (error: any) {
    console.error('❌ Image analysis failed:', error.message);
  }

  console.log('Test 2: Analyzing image without text message');
  console.log('==============================================');
  try {
    const result = await analyzeImageWithSymptoms(
      `data:image/png;base64,${testImageBase64}`,
      undefined,
      'patient'
    );
    console.log('Response:', result);
    console.log('✅ Image analysis without text working\n');
  } catch (error: any) {
    console.error('❌ Image analysis failed:', error.message);
  }

  console.log('Test 3: Doctor role image analysis');
  console.log('===================================');
  try {
    const result = await analyzeImageWithSymptoms(
      `data:image/png;base64,${testImageBase64}`,
      'Patient presents with this skin lesion. Assess clinical significance.',
      'doctor'
    );
    console.log('Response:', result);
    console.log('✅ Doctor image analysis working\n');
  } catch (error: any) {
    console.error('❌ Doctor image analysis failed:', error.message);
  }

  console.log('🎉 All tests completed!');
  console.log('\nNote: To test with real medical images:');
  console.log('1. Take a photo or use a medical image');
  console.log('2. Convert to base64 using: cat image.jpg | base64');
  console.log('3. Replace testImageBase64 variable with actual base64 data');
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});


