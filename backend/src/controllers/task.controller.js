import {
    createTask as createTaskService,
    getAllTasks as getAllTasksService,
    getTaskById as getTaskByIdService,
    updateTask as updateTaskService,
    deleteTask as deleteTaskService
} from '../services/task.service.js';

export const createTask = async (req, res, next) => {
    // const task = req.userId
    try {
        const task = await createTaskService(req.userId, req.body);
        res.status(201).json({
            success: true,
            message: 'Task created successfully',
            data: { task }
        })
    } catch (error) {
        next(error)
    }
}
export const getAllTask = async (req, res, next) => {
    try {
        const { projectId } = req.query;
        const tasks = await getAllTasksService(req.userId, {
            projectId
        });
        res.status(200).json({
            success: true,
            message: 'Task fetch successfully',
            results: tasks.length,
            data: { tasks }
        })
    } catch (error) {
        next(error)
    }
}

export const getTaskById = async (req, res, next) => {
    try {
        const { taskId } = req.params;
        const task = await getTaskByIdService(taskId, req.userId);

        res.status(200).json({
            success: true,
            data: { task },
        })
    } catch (error) {
        next(error)
    }
}

export const updateTask = async (req, res, next)=>{
    try {
        const { taskId } = query.paarms;
        const allowedFields = [
            'title',
            'description',
            'assignedTo',
            'status',
            'priority',
            'dueDate',
        ];
        const updates = {}

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field]
            }
        })

        if (Object.keys(updates).length === 0) {
            const error = new Error('No valid field provided for updates');
            error.statusCode = 400;
            throw error;
        }

        const task = await updateTaskService(taskId, req.userId, updates);
        res.status(201).json({
            success: true,
            message: 'Task updated successfully.',
            data: { task }
        })

    } catch (error) {
        next(error)
    }
}

export const deleteTask = async (req, res, next) => {
    try {
        const { taskId } = req.params;
        const result = await deleteTaskService(taskId, req.userId);
        res.status(200).json({
            success: true,
            message: result.message,
        })
    } catch (error) {
        next(error)
    }
}
