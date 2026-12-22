import { useEffect, useState } from "react";
import { apiRequest } from '../services/api.js';
import '../features/tasks/tasks.css';

function Tasks() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        let isMounted = true;
        const fetchProject = async () => {
            try {
                setLoading(true);
                setError('');
                const response = await apiRequest('/tasks');
                if (!isMounted) return;
                // Expected backend response: { success: true, tasks: [...] }
                console.log("response", response)
                setTasks(response.data.tasks || []);

            } catch (err) {
                if (isMounted) {
                    setError(err.message || 'Failed to fetch tasks')
                }
            } finally {
                if (isMounted == true) {
                    setLoading(false)
                }
            }
        }
        fetchProject();

        return () => {
            return false;
        }
    }, [])

    const formatDate = (date) => {
        if (!date) return 'No due date';
        const parsedDate = new Date(date);
        if (Number.isNaN(parsedDate.getTime())) {
            return 'Invalid date'
        }

        return parsedDate.toLocaleDateString();
    }

    if (loading) {
        return (
            <div className="tasks-page">
                <p className="tasks-message">Loading tasks...</p>
            </div>
        )
    }

    if (error) {
        return (
            <div className="tasks-page">
                <p className="tasks-error">{error}</p>
                <button onClick={() => window.location.reload()}>Try Again...</button>
            </div>
        )
    }


    return (
        <div className="tasks-pages">
            <div className="tasks-header">
                <div>
                    <h1>Tasks</h1>
                    <p>Manage and track your project tasks</p>
                </div>
                <span className="tasks-count">
                    {tasks.length}{tasks.length === 1 ? 'Task' : 'Tasks'}
                </span>
            </div>

            {tasks.length === 0 ? (<div className="tasks-empty">
                <h3>No tasks found</h3>
                <p>You haven't created any tasks yet.</p>
            </div>) : (
                <div className="tasks-list">
                    {tasks.map((task) =>
                        <div>
                            <article className="task-item" key={task._id}>
                                <div className="task-item-header">
                                    <h3>{task.title}</h3>
                                    <span className={`task-priority priority-${task.priority}`}>
                                        {task.priority}
                                    </span>
                                </div>

                                <p className="task-description">
                                    {task.description || 'No description provided.'}
                                </p>

                                <div className="task-meta">
                                    <span>
                                        Status: {task.status}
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
                    )}
                </div>
            )
            }
        </div>
    )
}

export default Tasks;