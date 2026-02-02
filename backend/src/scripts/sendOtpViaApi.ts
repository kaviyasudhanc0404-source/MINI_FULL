// Trigger OTP generation via the backend API for a specific appointment
// Usage (PowerShell):
//  $env:APPT_ID = "<appointment_id>"; $env:TOKEN = "<jwt_token>"; npm run send-otp-api

const API_URL = process.env.API_URL || process.env.VITE_API_URL || 'http://localhost:5081';
const APPT_ID = process.env.APPT_ID;
const TOKEN = process.env.TOKEN;

async function main() {
  if (!APPT_ID) throw new Error('Missing APPT_ID env');
  if (!TOKEN) throw new Error('Missing TOKEN env');

  const url = `${API_URL}/api/appointments/${APPT_ID}/generate-otp`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    },
  });

  const text = await res.text();
  let data: any;
  try { data = JSON.parse(text); } catch { data = { raw: text }; }

  if (!res.ok) {
    console.error('❌ Request failed:', res.status, res.statusText, data);
    process.exit(1);
  }
  console.log('✅ OTP trigger response:', data);
}

main().catch((err) => {
  console.error('❌ Error triggering OTP:', err);
  process.exit(1);
});


