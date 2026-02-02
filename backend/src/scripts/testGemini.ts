import { analyzeSymptoms, generateChatResponse } from '../services/healthAssistantService.js';

async function main() {
  console.log('🧪 Testing Hybrid Gemini + Groq Fallback\n');

  // Test 1: Symptom Analysis
  console.log('Test 1: Symptom Analysis');
  console.log('========================');
  try {
    const result = await analyzeSymptoms('I have a persistent cough, fever, and difficulty breathing');
    console.log('Analysis:', result.analysis);
    console.log('Specializations:', result.suggestedSpecializations);
    console.log('Urgency:', result.urgencyLevel);
    console.log('✅ Symptom analysis working\n');
  } catch (error: any) {
    console.error('❌ Symptom analysis failed:', error.message);
  }

  // Test 2: Patient Chat
  console.log('Test 2: Patient Chat');
  console.log('====================');
  try {
    const response = await generateChatResponse(
      'What should I do if I have a mild headache?',
      'patient'
    );
    console.log('Response:', response);
    console.log('✅ Patient chat working\n');
  } catch (error: any) {
    console.error('❌ Patient chat failed:', error.message);
  }

  // Test 3: Doctor Chat
  console.log('Test 3: Doctor Chat');
  console.log('===================');
  try {
    const response = await generateChatResponse(
      'Patient presents with acute chest pain radiating to left arm. What should be the immediate workup?',
      'doctor'
    );
    console.log('Response:', response);
    console.log('✅ Doctor chat working\n');
  } catch (error: any) {
    console.error('❌ Doctor chat failed:', error.message);
  }

  console.log('🎉 All tests completed!');
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});


