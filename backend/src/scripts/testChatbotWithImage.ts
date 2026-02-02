// Test the chatbot API endpoint with image
import fetch from 'node-fetch';

const API_BASE = 'http://localhost:5082/api';

// Small test image (1x1 blue pixel)
const testImageBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M/wHwAEBgIApD5fRAAAAABJRU5ErkJggg==';

async function testChatbotWithImage() {
  console.log('🧪 Testing Chatbot API with Image Upload\n');

  console.log('Test 1: Patient chatbot with image');
  console.log('===================================');
  try {
    const response = await fetch(`${API_BASE}/chatbot/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: 'I have a rash on my arm. What could this be?',
        role: 'patient',
        imageBase64: testImageBase64,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${await response.text()}`);
    }

    const data = await response.json();
    console.log('Response:', data.response);
    console.log('✅ Patient image chat working\n');
  } catch (error: any) {
    console.error('❌ Test failed:', error.message);
  }

  console.log('Test 2: Doctor chatbot with image');
  console.log('==================================');
  try {
    const response = await fetch(`${API_BASE}/chatbot/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: 'Evaluate this skin presentation for differential diagnosis',
        role: 'doctor',
        imageBase64: testImageBase64,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${await response.text()}`);
    }

    const data = await response.json();
    console.log('Response:', data.response);
    console.log('✅ Doctor image chat working\n');
  } catch (error: any) {
    console.error('❌ Test failed:', error.message);
  }

  console.log('Test 3: Text-only chat (no image)');
  console.log('==================================');
  try {
    const response = await fetch(`${API_BASE}/chatbot/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: 'What are the symptoms of dehydration?',
        role: 'patient',
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${await response.text()}`);
    }

    const data = await response.json();
    console.log('Response:', data.response.substring(0, 200) + '...');
    console.log('✅ Text-only chat still working\n');
  } catch (error: any) {
    console.error('❌ Test failed:', error.message);
  }

  console.log('🎉 All API tests completed!');
}

testChatbotWithImage().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});


