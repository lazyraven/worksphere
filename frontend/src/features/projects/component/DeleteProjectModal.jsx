
import './project.css';

const DeleteProjectModal = (({ isOpen, onClose, project, onConfirm, deleting, deleteError }) => {
    if (!isOpen) {
        return null;
    }
    return (
        <div className="modal-overlay">
            <div className="modal-content delete-modal"
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="delete-project-title"
                aria-describedby="delete-project-description"
            >
                <h2 id="delete-project-title">
                    Delete Project ?
                </h2>

                <p id="delete-project-description">
                    Are you sure you want to delete
                    <strong> {project?.name} </strong>
                    This action cannot be undone.
                </p>

                {deleteError && (<p className='api-error' role="alert">{deleteError}</p>)}
                <div className="modal-actions">
                    <button type="button" className="cancel-btn" onClick={onClose} disabled={deleting}>Cancel</button>
                    <button type="button" className="delete-project-btn" onClick={onConfirm}
                        disabled={deleting}
                    >{deleting ? 'Deleting...' : 'Delete Project'}</button>
                </div>
            </div>
        </div>
    )
})

export default DeleteProjectModal;