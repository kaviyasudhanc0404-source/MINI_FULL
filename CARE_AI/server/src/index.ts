import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import { connectToDatabase } from './lib/db';
import authRouter from './routes/auth';
import doctorsRouter from './routes/doctors';
import appointmentsRouter from './routes/appointments';
import chatbotRouter from './routes/chatbot';
import adminAppointmentsRouter from './routes/adminAppointments';

const app = express();

app.use(cors({ origin: env.corsOrigin, credentials: true }));
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', env: env.nodeEnv });
});

app.use('/api/auth', authRouter);
app.use('/api/doctors', doctorsRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/admin/appointments', adminAppointmentsRouter);
app.use('/api/chatbot', chatbotRouter);

const start = async () => {
  try {
    await connectToDatabase(env.mongoUri);
    console.log('✅ Connected to MongoDB');
    app.listen(env.port, () => {
      // eslint-disable-next-line no-console
      console.log(`API listening on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

start().catch(err => {
  console.error('❌ Unhandled error during startup:', err);
  process.exit(1);
});


