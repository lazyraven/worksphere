function TaskDetails({ task }) {
    const formatDate = (date) => {
        if (!date) return 'No due date';
        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return 'Invalid Date'
        }
        return parsedDate.toLocaleDateString();
    }

    const formatLabel = (value) => {
        if (!value) return 'N/A';

        return value.split('-')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }

    return (
    <section className="task-details">
        <div className="task-details-header">
            <div>
                <h1>{task.title}</h1>
                <p>{task.description || 'No description provided'}</p>
            </div>

            <span className={`task-priority priority-${task.priority}`}>
                {formatLabel(task.priority)}
            </span>

        </div>

        <div className="task-details-grid">
            <div className="task-detail-item">
                <label>Status</label>
                <p>{formatLabel(task.status)}</p>
            </div>

            <div className="task-detail-item">
                <label>Priority</label>
                <p>{formatLabel(task.priority)}</p>
            </div>

            <div className="task-detail-item">
                <label>Project</label>
                <p>{task.project?.name || 'Unknown project'}</p>
            </div>

            <div className="task-detail-item">
                <label>Created By</label>
                <p>{task.createdBy?.name || 'Unknown user'}</p>
            </div>

            <div className="task-detail-item">
                <label>Created By</label>
                <p>{task.createdBy?.name || 'Unknown user'}</p>
            </div>

            <div className="task-detail-item">
                <label>Assigned To</label>
                <p>{task.assignedTo?.name || 'Unassigned'}</p>
            </div>

            <div className="task-detail-item">
                <label>Due Date</label>
                <p>{formatDate(task.dueDate)}</p>
            </div>

            <div className="task-detail-item">
                <label>Created At</label>
                <p>{formatDate(task.createdAt)}</p>
            </div>

            <div className="task-detail-page">
                <label>Last Updated</label>
                <p>{formatDate(task.updatedAt)}</p>
            </div>
        </div>
    </section>
    )
}

export default TaskDetails;