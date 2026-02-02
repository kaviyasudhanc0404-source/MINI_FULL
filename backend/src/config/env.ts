import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

function parseOrigins(input: string | undefined): string[] {
  if (!input) return ['http://localhost:5173', 'http://localhost:8080', 'http://127.0.0.1:8080'];
  return input
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
}

export const env = {
  port: process.env.PORT ? parseInt(process.env.PORT, 10) : 5081,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/careai',
  jwtSecret: process.env.JWT_SECRET || 'change_this_secret',
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigins: parseOrigins(process.env.CORS_ORIGIN),
  groqApiKey: process.env.GROQ_API_KEY || '',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  emailHost: process.env.EMAIL_HOST || 'smtp.gmail.com',
  emailPort: process.env.EMAIL_PORT ? parseInt(process.env.EMAIL_PORT, 10) : 465,
  emailSecure: process.env.EMAIL_SECURE === 'true',
  emailUser: process.env.EMAIL_USER || '',
  emailPass: process.env.EMAIL_PASS || '',
  groqModel: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  mlServiceUrl: process.env.ML_SERVICE_URL || 'http://localhost:5000',
};

