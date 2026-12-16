import './project.css';
import { useEffect, useState } from 'react';
import { validateProject } from '../../../utils/projectValidation'
import { apiRequest } from '../../../services/api'

const EditProjectModal = ({ isOpen, onClose, project, onProjectUpdated }) => {
    const [formData, setFormData] = useState({
        name: '',
        descritption: '',
        status: 'planning'
        // name: project.name || '',
        // description: project.description || '',
        // status: project.status || ''
    })
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [apiError, setApiError] = useState('')

    useEffect(() => {
        if (project && isOpen) {
            setFormData({
                name: project.name || '',
                description: project.description || '',
                status: project.status || ''
            }, [project, isOpen])
        }
    }, [project, isOpen])

    if (!isOpen) {
        return null;
    };

    const hasChange = formData.name.trim() !== project.name ||
        formData.description.trim() !== (project.description || '') ||
        formData.status !== project.status;

    const handleChange = (event) => {
        console.log("event", event);
        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));

        setErrors((previousErrors) => ({
            ...previousErrors,
            [name]: ''
        }))

        setApiError('');
    }

    const handleSubmit = async () => {
        if (saving) return;
        event.preventDefault();

        const validationErrors = validateProject(formData);
        setErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) {
            return;
        }
        console.log('Validated project data:', formData);

        // This closes the modal without calling the backend when nothing has changed.
        if (!hasChange) {
            onClose();
            return;
        }
        try {
            setSaving(true);
            setApiError('');

            const payload = {
                name: formData.name.trim(),
                description: formData.description.trim(),
                status: formData.status
            }
            const response = await apiRequest(`/projects/${project._id}`,
                {
                    method: 'PATCH',
                    body: JSON.stringify(payload)
                }
            );
            onProjectUpdated(response.data);
        } catch (error) {
            setApiError(error.message || 'Failed to update project.');
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="modal-overlay">
            <div className="modal-content"
                role="dialog"
                aria-modal="true"
                aria-labelledby="edit-project-title"
            >
                <div className="modal-header">
                    <div className="project-modal-header">
                        <h2 id="edit-project-title">Edit Project</h2>
                        <button type="button"
                            onClick={onClose}
                            aria-label="Close modal"
                        >&times;</button>
                    </div>
                </div>
                <p>Edit your project details here.</p>
                <form onSubmit={handleSubmit}>
                    <div className="project-modal-body">

                        <div className="form-group">
                            <label htmlFor="name">Project Name</label>
                            <input id='name' name='name' type='text' value={formData.name} onChange={handleChange}
                                disabled={saving}
                            />
                            {errors.name && <p className='field-error'>{errors.name}</p>}
                        </div>

                        <div className="form-group">
                            <label htmlFor="name">Description</label>
                            <textarea id='description' name='description' type='text' value={formData.description} onChange={handleChange}
                                disabled={saving}
                            />
                            {errors.description && <p className='field-error'>{errors.description}</p>}
                        </div>
                        <div className="form-group">
                            <label htmlFor="status">Staus</label>
                            <select name="status" id="status" value={formData.status} onChange={handleChange} disabled={saving}>
                                <option value="planning">Planning</option>
                                <option value="active">Active</option>
                                <option value="on-hold">On Hold</option>
                                <option value="completed">Completed</option>
                            </select>
                        </div>
                        {apiError && (<p className='api-error' role="alert">{apiError}</p>)}
                    </div>
                    {/* <div className="modal-actions"> */}
                    <div className="project-modal-footer">
                        <button type="button" onClick={onClose} disabled={saving}>
                            Cancel
                        </button>
                        <button type="submit" className={saving || !hasChange ? 'create-btn disabled' : 'create-btn'} disabled={saving || !hasChange}>
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditProjectModal;