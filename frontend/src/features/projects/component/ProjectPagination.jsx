import './project.css';
const ProjectPagination = ({ pagination, onPageChange }) => {
    const { currentPage,
        totalPages,
        totalProjects,
        hasNextPage,
        hasPreviousPage
    } = pagination;

    if (totalPages === 0) {
        return null;
    }

    return (
        <div className="project-pagination">
            <div className="pagination-info">
                <p>Page {currentPage} of {totalPages}</p>
                <p>Total Projects: {totalProjects}</p>
            </div>

            <div className="pagination-actions">
                <button type="button" disabled={!hasPreviousPage}
                    onClick={() => onPageChange(currentPage - 1)}>Previous</button>

                <span>{currentPage} / {totalPages}</span>

                <button type="button" disabled={!hasNextPage} onClick={() => onPageChange(currentPage + 1)}>Next</button>
            </div>
        </div>
    )
}

export default ProjectPagination;