import {useEffect, useState} from 'react';
import {useParams, useNavigate} from 'react-router-dom';
import {apiRequest} from '../services/api.js';
import TaskDetails from  '../features/tasks/component/TaskDetails.jsx'

function TaskDetailsPage(){
    const {taskId} = useParams();
    const navigate = useNavigate();

    const [task, setTask] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        let isMounted = true;
        const fetchProject = async () => {
            try {
                setLoading(true);
                setError('');

                const response = await apiRequest(`/tasks/${taskId}`);
                if (isMounted) {
                    setTask(response.data.task);
                }

            } catch (err) {
                if (isMounted) {
                    setError(err.message || 'Failed to fetch task details.');
                }

            } finally {
                if (isMounted) {

                    setLoading(false); isMounted
                }
            }
        }
        fetchProject();

        return () => {
            isMounted = false;
        };
    }, [taskId]);

    if(loading){
        return <div className='task-details-page'> Loading task details...</div>
    }

    if(error){
        return <div className='task-details-page'>
            <div className="task-error">{error}</div>
            <button onClick={()=>navigate('/tasks')}>Back to Tasks</button>
        </div>
    }

    if (!task) {
        return <div className="task-details-page">
            <p>No Tasks Found</p>
            <button onClick={navigate('/tasks')}>Back to Tasks</button>
        </div>
    }

    return(
        <div className="task-details-page">
            <button className="task-back-button" onClick={()=>navigate('/tasks')}>
                ← Back to Tasks
            </button>
            <TaskDetails task={task} />
        </div>
    )
}


export default TaskDetailsPage;