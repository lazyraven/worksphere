import { useEffect, useState } from "react";
import { apiRequest } from '../services/api.js';
import '../features/tasks/tasks.css';
import TaskCard  from "../features/tasks/component/TaskCard.jsx";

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
                            <TaskCard key={task._id} task={task}/>
                        </div>
                    )}
                </div>
            )
            }
        </div>
    )
}

export default Tasks;