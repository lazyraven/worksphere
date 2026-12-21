import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'task title is required'],
        trim: true,
        minLength: [2, 'Task title contains at least 2 characters'],
        maxLength: [100, 'Task title cannot exceed 100 characters']
    },
    description: {
        type: String,
        trim: true,
        maxLength: [2000, 'Description cannot exceed 2000 characters'],
        default: ''
    },
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: [true, 'Project reference is required']
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Created by reference is required']
    },
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    status: {
        type: String,
        enum: {
            values: ['todo', 'in-progress', 'completed', 'blocked'],
            message: 'Invalid task status. Allowed values are: todo, in-progress, completed, blocked'
        },
        default: 'todo'
    },
    priority: {
        type: String,
        enum: {
            values: ['low', 'medium', 'high', 'urgent'],
            message: 'Invalid task priority. Allowed values are: low, medium, high, urgent'
        },
        default: 'medium'
    },
    dueDate: {
        type: Date,
        default: null
    }
},
    {

        timestamps: true
    }
)

// These will help with project-specific task queries and filtering.
taskSchema.index({ project: 1 });
taskSchema.index({ assignedTo: 1 });
taskSchema.index({ createdBy: 1 });
taskSchema.index({ project: 1, status: 1 });

const Task = mongoose.models.Task || mongoose.model('Task', taskSchema)
export default Task;