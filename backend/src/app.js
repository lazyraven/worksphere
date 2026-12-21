import express from 'express';
import cors from 'cors';
import healthRoutes from './routes/health.routes.js'
import authRoutes from './routes/auth.routes.js'
import profileRoutes from './routes/profile.routes.js'
import { errorHandler } from './middleware/error.middleware.js';
import projectRoutes from './routes/project.routes.js';
import taskRoutes from './/routes/task.routes.js'
const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    message: 'WorkSphere API is running'
  });
});

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes );

app.use(errorHandler)
export default app;