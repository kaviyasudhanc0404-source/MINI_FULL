import { analyzeSymptoms, generateChatResponse, answerMedicalQuestion, suggestTreatment } from '../services/healthAssistantService.js';

async function main() {
  const symptomSample = analyzeSymptoms('I have chest pain and shortness of breath');
  console.log('Symptom analysis sample:', symptomSample);

  console.log('\n--- Patient chat samples ---');
  console.log(generateChatResponse('hi', 'patient'));
  console.log('\n');
  console.log(generateChatResponse('What helps improve my sleep schedule?', 'patient'));

  console.log('\n--- Doctor chat samples ---');
  console.log(generateChatResponse('Patient reports persistent cough with fever for five days.', 'doctor'));
  console.log('\n');
  console.log(generateChatResponse('How should I structure the follow-up plan after initiating new therapy?', 'doctor'));

  const questionSample = answerMedicalQuestion('What are the next steps for uncontrolled hypertension?', '55-year-old with diabetes');
  console.log('\nMedical question sample:', questionSample);

  const treatmentSample = suggestTreatment('Type 2 diabetes', 'Patient struggles with medication adherence');
  console.log('\nTreatment suggestion sample:', treatmentSample);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


