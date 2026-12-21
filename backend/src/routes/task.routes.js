import express from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import {createTask, getAllTask, getTaskById, updateTask,deleteTask} from '../controllers/task.controller.js'

const router = express.Router();

// All task routes require authentication
router.use(authenticate);

// Create task
router.post('/', createTask);

// Get all accessible tasks
router.get('/', getAllTask);

// Get task by ID
router.get('/:taskId', getTaskById);

// Update task
router.patch('/:taskId', updateTask);

// Delete task
router.delete('/:taskId', deleteTask);

export default router;