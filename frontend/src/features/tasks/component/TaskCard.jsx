
import { useNavigate } from "react-router-dom";
function TaskCard({ task }) {
    const navigate = useNavigate();
    const formatDate = (date) => {
        if (!date) return 'No due date';
        const parsedDate = new Date(date);
        if (Number.isNaN(parsedDate.getTime())) {
            return 'Invalid date'
        }

        return parsedDate.toLocaleDateString();
    }

      const formatLabel = (value) => {
    if (!value) return 'N/A';

    return value
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };
    return (
        <div className="tasks-pages">
            <article className="task-item" key={task._id}
                onClick={() => navigate(`/tasks/${task._id}`)}
                role='link'
                onKeyDown={(event) => {
                    if (event.key == 'Enter' || event.key == ' ') {
                        event.preventDefault();
                        navigate(`/tasks/${task._id}`)
                    }
                }}
            >
                <div className="task-item-header">
                    <h3>{task.title}</h3>
                    <span className={`task-priority priority-${task.priority}`}>
                        {formatLabel(task.priority)}
                    </span>
                </div>
                <p className="task-description">{task.description || 'No description provided'}</p>

                <div className="task-meta">
                    <span className={`task-status status-${task.status}`}>
                        Status: {formatLabel(task.status)}
                    </span>

                    <span>
                        Project: {task.project?.name || 'Unknown project'}
                    </span>

                    <span>
                        Assigned to: {task.assignedTo?.name || 'Unassigned'}
                    </span>

                    <span>
                        Due: {formatDate(task.dueDate)}
                    </span>
                </div>
            </article>
        </div>
    )
}

export default TaskCard;