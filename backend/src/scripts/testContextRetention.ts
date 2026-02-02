import { generateChatResponse, analyzeSymptoms } from '../services/healthAssistantService.js';

async function main() {
  console.log('🧪 Testing Context Retention in Chatbot\n');

  // Simulate a conversation flow
  const conversationHistory: Array<{ role: 'user' | 'assistant', content: string }> = [];

  // Step 1: User describes symptoms
  console.log('Step 1: User describes symptoms');
  console.log('=================================');
  const userMessage1 = 'I have chest pain and shortness of breath';
  console.log('User:', userMessage1);
  
  const response1 = await generateChatResponse(
    userMessage1,
    'patient',
    undefined,
    conversationHistory
  );
  console.log('AI:', response1.substring(0, 150) + '...\n');
  
  conversationHistory.push({ role: 'user', content: userMessage1 });
  conversationHistory.push({ role: 'assistant', content: response1 });

  // Step 2: Analyze symptoms to get predicted conditions
  console.log('Step 2: Analyze symptoms');
  console.log('========================');
  const analysis = await analyzeSymptoms(userMessage1);
  console.log('Predicted conditions:', analysis.probableConditions);
  console.log('Suggested specializations:', analysis.suggestedSpecializations);
  console.log('Analysis:', analysis.analysis.substring(0, 150) + '...\n');
  
  // Add analysis to conversation history
  conversationHistory.push({ 
    role: 'assistant', 
    content: `${analysis.analysis}\n\nPredicted conditions: ${analysis.probableConditions?.join(', ')}`
  });

  // Step 3: User asks for doctor recommendation (should use context)
  console.log('Step 3: User asks "recommend doctor"');
  console.log('=====================================');
  const userMessage2 = 'recommend doctor';
  console.log('User:', userMessage2);
  
  const response2 = await generateChatResponse(
    userMessage2,
    'patient',
    undefined,
    conversationHistory
  );
  console.log('AI:', response2.substring(0, 200) + '...\n');
  
  conversationHistory.push({ role: 'user', content: userMessage2 });
  conversationHistory.push({ role: 'assistant', content: response2 });

  // Step 4: Analyze with context for doctor recommendation
  console.log('Step 4: Symptom analysis with context');
  console.log('======================================');
  const contextMessage = `${userMessage2}\n\nPrevious analysis: ${analysis.analysis}\nPredicted conditions: ${analysis.probableConditions?.join(', ')}`;
  const analysisWithContext = await analyzeSymptoms(contextMessage);
  console.log('Contextual analysis:', analysisWithContext.analysis);
  console.log('Suggested specializations:', analysisWithContext.suggestedSpecializations);
  console.log('✅ Specializations should match the previously predicted conditions!\n');

  // Step 5: Follow-up question (should remember context)
  console.log('Step 5: Follow-up question');
  console.log('==========================');
  const userMessage3 = 'what treatment options are available?';
  console.log('User:', userMessage3);
  
  const response3 = await generateChatResponse(
    userMessage3,
    'patient',
    undefined,
    conversationHistory
  );
  console.log('AI:', response3.substring(0, 200) + '...');
  console.log('✅ Response should reference the chest pain condition!\n');

  console.log('🎉 Context retention test completed!');
  console.log('\nKey observations:');
  console.log('1. Conversation history includes predicted conditions');
  console.log('2. "Recommend doctor" uses previous disease context');
  console.log('3. Follow-up questions maintain awareness of discussed conditions');
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});


