import './project.css';

function projectFilters({
    search,
    onSearchChange,
    status,
    onStatusChange,
    sortBy,
    onSortChange,
    order,
    onOrderChange,
    onReset
}) {
    return (

        <div className="project-filters">
            <input
                type="text"
                placeholder="Search projects..."
                value={search}
                onChange={(event) => (onSearchChange(event.target.value))}
            />

            <select value={status} onChange={(event) => onStatusChange(event.target.value)}>
                <option value="">All Statuses</option>
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="on-hold">On Hold</option>
                <option value="completed">Completed</option>
            </select>

            <select value={sortBy} onChange={(event) => onSortChange(event.target.value)}>
                <option value="createdAt">Created At</option>
                <option value="updatedAt">Updated At</option>
                <option value="name">Project Name</option>
            </select>

            <select value={order} onChange={(event) => onOrderChange(event.target.value)}>
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
            </select>

            <button type="button" onClick={onReset}>Reset Filters</button>
        </div>
    )
}

export default projectFilters;