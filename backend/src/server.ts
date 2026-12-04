import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import leadRoutes from './routes/leadRoutes';
import pipelineRoutes from './routes/pipelineRoutes';
import taskRoutes from './routes/taskRoutes';
import settingRoutes from './routes/settingRoutes';
import eventRoutes from './routes/eventRoutes';
import resourceRoutes from './routes/resourceRoutes';
import bookingRoutes from './routes/bookingRoutes';
import stripeRoutes from './routes/stripeRoutes';
import coworkingRoutes from './routes/coworkingRoutes';
import surveyRoutes from './routes/surveyRoutes';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Basic health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/leads', leadRoutes);
app.use('/api/pipelines', pipelineRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/settings', settingRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/stripe', stripeRoutes);
app.use('/api/coworking', coworkingRoutes);
app.use('/api/survey', surveyRoutes);

if (process.env.NODE_ENV !== 'production') {
  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
}

export default app;
