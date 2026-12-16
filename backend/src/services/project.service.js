import mongoose from 'mongoose'
import Project from '../models/Project.js';

// Create a new project
export const createProject = async (userId, projectData) => {
    const {name, description, status} = projectData;
    const project = await Project.create({
        name,
        description,
        status,
        // owner: req.user.id // This should be assigned when creating the project. because project model uses(schema) - owner: req.user.id
        owner: userId,
        members: [userId],
    })
    return project;
}

const escapeRegex = (value)=>{
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
export const getAllProject = async (userId, filters={}) => {
    const {search, status, sortBy, order, page=1, limit=10,} = filters;
    const allowedStatuses = [
        'planning',
        'active',
        'on-hold',
        'completed',
    ]
    const allowedSortFields = [
        'createdAt',
        'updatedAt',
        'name'
    ]

    // Always restrict results to projects the user can access
    const query = {
        $or: [
            {owner: userId},
            {members: userId},
        ],
    }

    // Apply text search when a search term is provided
    if(search && search.trim()){
        const searchTerm = escapeRegex(search.trim());
        query.$and = [
            {
                $or:[
                    {name: {$regex: searchTerm, $options: 'i'}},
                    {description:{$regex: searchTerm, $options: 'i'}}
                ]
            }
        ]
    }

    if (status && status.trim()) {
        const normalizedStatus = status.trim().toLowerCase();
        if (!allowedStatuses.includes(normalizedStatus)) {
            const error = new Error('Invalid project status');
            error.statusCode = 400;
            throw error;
        }
        query.status = normalizedStatus;
    }

    const normalizedSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt'
    const normalizedOrder = order === 'asc' ? 1 : -1;
    const sortOptions =  {
        [normalizedSortBy]: normalizedOrder
    }

    const skip = (page-1)*limit;
    // Currently, you return the paginated projects directly.
    // We now need two database operations:
    // Add Pagination Metadata to API Response
    const [projects, totalProjects] = await Promise.all([
        Project.find(query)
            .populate('owner', 'name email avatar')
            .populate('members', 'name email avatar')
            .sort(sortOptions)
            .skip(skip)
            .limit(limit),

        Project.countDocuments(query)
    ])
 
    const totalPages = Math.ceil(totalProjects / limit);
    return {
        projects,
        pagination: {
            currentPages: page,
            totalPages,
            totalProjects,
            limit,
            haNextPage: page < totalPages,
            hasPreviousPage: page > 1 & totalPages > 0,
        }
    }
    // const projects = await Project.find(query)
    //     .populate('owner', 'name email avatar')
    //     .populate('members', 'name email avatar')
    //     .sort(sortOptions)
    //     .skip(skip)
    //     .limit(limit);
    // return projects;
}

export const getProjectById = async (projectId, userId) => {

    // Validate MongoDB ObjectId
    if (!mongoose.isValidObjectId(projectId)) {
        throw new Error('Invalid Project id');
    }

    // Find project accessible to the logged-in user
    const project = await Project.findOne({
        _id: projectId,
        $or: [{ owner: userId },
        { members: userId }
        ]
    })
        .populate('owner', 'name email avatar')
        .populate('members', 'name email avatar');

    if (!project) {
        throw new Erros('')
    }
    return project;
}

export const updateProject = async (projectId, userId, updates) => {
    // Validate MongoDB ObjectId
    if (!mongoose.isValidObjectId(projectId)) {
        throw new Error('Invalid project ID');
    }

    // Find project owned by the authenticated user
    const project = await Project.findOne({
        _id: projectId,
        owner: userId
    })
    if (!project) {
        throw new Error('Project not found or you are not authorized');
    }

    // Allow only specific fields to be updated
    const allowFields = ['name', 'description', 'status'];
    for (const field of allowFields) {
        if (updates[field] !== undefined) {
            project[field] = updates[field]
        }
    }
    // Save and run Mongoose validation
    await project.save();

    return project;
}

export const deleteProject = async (projectId, userId)=>{
 // Validate MongoDB ObjectId
    if(!mongoose.isValidObjectId(projectId)){
    throw new Error('projectId is invalid');
}

 // Delete only if the authenticated user is the owner
const project = await Project.findOneAndDelete({
    _id: projectId,
    owner: userId
})
if(!project){
    throw new Error('Project not found or you are not authorized')
}
return project;
}