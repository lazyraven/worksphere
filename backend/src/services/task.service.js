import mongoose from 'mongoose';
import Task from '../models/Task.js';;
import Project from '../models/Project.js';
import User from '../models/User.js';


// Find a project accessible to the authenticated user.
const getAccessibleProject = async (projectId, userId) => {
    if (!mongoose.isValidObjectId(projectId)) {
        const error = new Error('Invalid project ID');
        error.statusCode = 400;
        throw error;
    }

    const project = await Project.findOne({
        _id: projectId,
        $or: [{ owner: userId }, { members: userId }]
    })

    if (!project) {
        const error = new Error('Project not found or access denied');
        error.statusCode = 404;
        throw error;
    }
    return project;
}

// Verify that the assigned user belongs to the project.
const validateAssignee = async (assignedTo, project) => {
    if (!assignedTo) {
        return null;
    }

    if (!mongoose.isValidObjectId(assignedTo)) {
        const error = new Error('Invalid assignee ID');
        error.statusCode = 400;
        throw error;
    }

    const projectMember = project.members.some((memberId) => memberId.toString() === assignedTo.toString());
    const projectOwner = project.owner.toString() === assignedTo.toString();

    if (!projectMember && !projectOwner) {
        const error = new Error('Assigned user is not a member of the project');
        error.statusCode = 400;
        throw error;
    }
    const userExists = await User.exists({
        _id: assignedTo,
        isActive: true
    })
    if (!userExists) {
        const error = new Error('Assigned user does not exist or is inactive');
        error.statusCode = 400;
        throw error;
    }

    return assignedTo;
}

// Create a new task.
export const createTask = async (userId, taskData) => {
    const { title, description, projectId, assignedTo, status, priority, dueDate } = taskData;

    // 1. Verify project access.
    const project = await getAccessibleProject(projectId, userId)

    // 2. Validate assignee.
    const validAssignee = await validateAssignee(assignedTo, project);

    // 3. Create task.
    const task = await Task.create({
        title,
        description,
        project: project._id,
        createdBy: userId,
        assignedTo: validAssignee,
        status,
        priority,
        dueDate
    })

    return task;
}

// getAll tasks
export const getAllTasks = async (userId, filters = {}) => {
    const { projectId } = filters;
    // Find projects accessible to the authenticated user.
    const accessibleProjects = await Project.find({
        $or: [
            { owner: userId },
            { members: userId }
        ]
    }).select('_id');

    const projectIds = accessibleProjects.map((project) => project._id);

    // Build task query
    const query = {
        project: { $in: projectIds }
    }

    // optional project filters
    if (projectId) {
        if (!mongoose.isValidObjectId(projectId)) {
            const error = new Error('Invalid project id');
            error.statusCode = 400;
            throw error;
        }

        const hasProjectAccess = projectIds.some((id) => id.toString() === projectId.toString())

        if (!hasProjectAccess) {
            const error = new Error('Project not found or access denied');
            error.statusCode = 400;
            throw error;
        }

        query.project = projectId;
    }
    // Retrieve tasks
    const tasks = await Task.find(query)
        .populate('project', 'name status')
        .populate('createdBy', 'name email avatar')
        .populate('assignedTo', 'name email avatar')
        .sort({ createdAt: -1 })

    return tasks;
}

export const getTaskById = async (taskId, userId) => {
    // 1. Validate task ID.
    if (!mongoose.isValidObjectId(taskId)) {
        const error = new Error('Invalid task ID');
        error.statusCode = 400;
        throw error;
    }
    // 3. Understand the important concepts
    // A. Find a task by ID
    // MongoDB searches for a document using its _id.
    // 2. Find the task.
    const task = await Task.findById(taskId)
        .populate('project', 'name status owner members')
        .populate('createdBy', 'name email avatar')
        .populate('assignedTo', 'name email avatar');
    // 3. Check whether the task exists.
    if (!task) {
        const error = new Error('Task not found');
        error.statusCode = 404;
        throw error;
    }

    // If the referenced project has been deleted,check immediately after finding the task:
    // task.project may be  null 
    if (!task.project) {
        const error = new Error('Associated project not found');
        error.statusCode = 404;
        throw error;
    }
    // 4. Verify project access.
    const project = task.project;
    const hasAccess =
        project.owner.toString() === userId.toString() ||
        project.members.some(
            (memberId) =>
                memberId.toString() === userId.toString()
        );
    if (!hasAccess) {
        const error = new Error(
            'You do not have permission to view this task'
        );
        error.statusCode = 403;
        throw error;
    }
    return task;
};

export const updateTask = async (taskId, userId, updates) => {
    //1. validate task ID
    if (!mongoose.isValidObjectId(taskId)) {
        const error = new Error('Invalid task ID');
        error.statusCode = 400;
        throw error;
    }

    //2. find task and populate project
    const task = await Task.findById(taskId).populate('project', 'owner members')
    if (!task) {
        const error = new Error('Task not found');
        error.statusCode = 404;
        throw error;
    }
    if (!task.project) {
        const error = new Error('Associate project not found');
        error.statusCode = 404;
        throw error;
    }

    const project = task.project;
    // check update permission

    const isProjectOwner = project.owner.toString() === userId.toString();
    const isTaskCreator = task.createdBy.toString() === userId.toString();
    const isAssignedUser = task.assignedTo?.toString() === userId.toString();

    if (!isProjectOwner && !isTaskCreator && !isAssignedUser) {
        const error = new Error('You do nott have permissions to update this task');
        error.statusCode = 404;
        throw error;
    }

    // 4. Validate assigned user if provided.
    if (updates.assignedTo !== undefined) {
        const validAssignee = await validateAssignee(updates.assignedTo, project);
        task.assignedTo = validAssignee
    }

    // 5. update only allowed fields.
    const allowedFields = [
        'title',
        'description',
        'status',
        'priority',
        'dueDate'
    ]

    allowedFields.forEach((field) => {
        if (updates[field] !== undefined) {
            task[field] = updates[field]
        }
    })

    // 6. save updated task
    await task.save();

    // 7. Return populate task
    await task.populate([
        { path: 'project', select: 'name status' },
        { path: 'createdBy', select: 'name email avatar' },
        { path: 'assignedTo', select: 'name email avatar' },
    ]);

    return task;
}

export const deleteTask = async (taskId, userId) => {
    // 1. Validate task ID
    if (!mongoose.isValidObjectId(taskId)) {
        const error = new Error('Invalid task ID');
        error.statusCode = 400;
        throw error;
    }
    // 2. find task and populate project ownership details
    const task = await Task.findById(taskId).populate(
        'project',
        'owner'
    );
    if (!task) {
        const error = new Error('Task not found');
        error.statusCode = 404;
        throw error;
    }

    // 3. check whether associated project exists
    if (!task.project) {
        const error = new Error('Associate project not found');
        error.statusCode = 404;
        throw error;
    }

    // 4.check delete permission
    const isProjectOwner = task.project.owner.toString() == userId.toString();
    const isTaskCreator = task.createdBy.toString() == userId.toString();
    if (!isProjectOwner && !isTaskCreator) {
        const error = new Error('You do not have permission to delete this task');
        error.statusCode = 403;
        throw error;
    }

    // 5.Delete task
    await Task.findByIdAndDelete(taskId);

    return {
        message: 'Task deleted successfully'
    }
}