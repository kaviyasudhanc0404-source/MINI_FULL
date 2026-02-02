import { analyzeSymptoms } from '../services/healthAssistantService.js';

async function main() {
  console.log('🧪 Testing Skin Condition Analysis with Doctor Recommendations\n');

  const skinSymptom = 'persistent facial redness, visible small blood vessels, and episodes of flushing. Patients may also have bumps or pimples on the cheeks, nose, or forehead';

  console.log('Testing symptom:', skinSymptom);
  console.log('=' + '='.repeat(79) + '\n');

  try {
    const result = await analyzeSymptoms(skinSymptom);
    
    console.log('✅ Analysis completed successfully!\n');
    console.log('Predicted Conditions:', result.probableConditions);
    console.log('Suggested Specializations:', result.suggestedSpecializations);
    console.log('Urgency Level:', result.urgencyLevel);
    console.log('\nAnalysis:');
    console.log(result.analysis);
    
    console.log('\n' + '='.repeat(80));
    console.log('Expected: Should suggest Dermatology');
    console.log('Actual:', result.suggestedSpecializations);
    
    if (result.suggestedSpecializations.some(s => s.toLowerCase().includes('dermatology'))) {
      console.log('✅ PASS: Dermatology correctly identified!');
    } else {
      console.log('❌ FAIL: Dermatology should be suggested for skin conditions!');
    }

  } catch (error) {
    console.error('❌ Error:', error);
  }
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});


