import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { createServer } from 'net';
import { env } from './config/env.js';
import { connectToDatabase } from './lib/db.js';
import { initializeScheduler } from './services/scheduler.js';
import authRouter from './routes/auth.js';
import doctorsRouter from './routes/doctors.js';
import appointmentsRouter from './routes/appointments.js';
import chatbotRouter from './routes/chatbot.js';
import adminRouter from './routes/admin.js';
import adminAppointmentsRouter from './routes/adminAppointments.js';
import notificationsRouter from './routes/notifications.js';
import adminStatsRouter from './routes/adminStats.js';
import messagesRouter from './routes/messages.js';
import ratingsRouter from './routes/ratings.js';
import platformReviewsRouter from './routes/platformReviews.js';
import ragRouter from './routes/rag.js';
import doctorRagRouter from './routes/doctorRag.js';
import videoConsultationRouter from './routes/videoConsultation.js';
import { startVideoConsultationReminderJob } from './jobs/videoConsultationReminders.js';


const app = express();

const corsOptions: cors.CorsOptions = {
  origin: env.nodeEnv === 'development' ? true : (origin, callback) => {
    if (!origin) return callback(null, true);
    if (env.corsOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('CORS not allowed'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  crossOriginOpenerPolicy: { policy: "unsafe-none" },
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '50mb' })); // Increased limit for image uploads
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', env: env.nodeEnv });
});

app.use('/api/auth', authRouter);
app.use('/api/doctors', doctorsRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/chatbot', chatbotRouter);
app.use('/api/admin/appointments', adminAppointmentsRouter);
app.use('/api/admin/notifications', notificationsRouter);
app.use('/api/admin/stats', adminStatsRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/messages', messagesRouter);
app.use('/api/ratings', ratingsRouter);
app.use('/api/platform-reviews', platformReviewsRouter);
app.use('/api/admin', adminRouter);
app.use('/api/rag', ragRouter);
app.use('/api/doctor-rag', doctorRagRouter);
app.use('/api/video-consultation', videoConsultationRouter);


async function isPortAvailable(port: number): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const tester = createServer();
    tester.unref();
    tester.once('error', (err: NodeJS.ErrnoException) => {
      if (err.code === 'EADDRINUSE' || err.code === 'EACCES') {
        resolve(false);
      } else {
        reject(err);
      }
    });
    tester.once('listening', () => {
      tester.close(() => resolve(true));
    });
    tester.listen({ port, host: '::' });
  });
}

async function resolvePort(preferredPort: number, maxAttempts = 10): Promise<{ port: number; changed: boolean }> {
  let port = preferredPort;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const available = await isPortAvailable(port);
    if (available) {
      return { port, changed: port !== preferredPort };
    }
    port += 1;
  }
  throw new Error(`No available ports found starting from ${preferredPort}`);
}

const start = async () => {
  const { port, changed } = await resolvePort(env.port);
  const server = app.listen(port, () => {
    if (changed) {
      // eslint-disable-next-line no-console
      console.warn(`Port ${env.port} is busy. Switched to ${port}. Override by setting PORT in your .env file.`);
    }
    // eslint-disable-next-line no-console
    console.log(`API listening on http://localhost:${port}`);
  });
  server.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EADDRINUSE') {
      // eslint-disable-next-line no-console
      console.error(`Unable to bind to port ${port}. Another process grabbed it. Set a different PORT env var and restart.`);
    } else {
      // eslint-disable-next-line no-console
      console.error('Server failed to start:', error);
    }
    process.exit(1);
  });
  try {
    await connectToDatabase(env.mongoUri);
    // eslint-disable-next-line no-console
    console.log('Connected to MongoDB');
    
    // Initialize scheduled jobs after database connection
    initializeScheduler();
    
    // Start video consultation reminder job
    startVideoConsultationReminderJob();
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('MongoDB connection failed:', (err as Error).message);
  }
};

start();




