import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom'
import { apiRequest } from '../services/api';
import ProjectCard from '../features/projects/component/ProjectCard'
import CreateProjectModal from '../features/projects/component/CreateProjectModal';
import ProjectFilters from '../features/projects/component/ProjectFilters';
import {buildProjectQueryParams} from '../features/projects/utils/projectQueryParams';
import useDebounce from '../hooks/useDebounce';
import ProjectPagination from '../features/projects/component/ProjectPagination';

// const projects = [
//     { id: 1, name: 'Worksphere Dashboard' },
//     { id: 2, name: 'Customer Portal' },
//     { id: 101, name: 'Setting' },
//     { id: 102, name: 'Project-1' },
//     { id: 103, name: 'Project-2' },
//     { id: 104, name: 'Project-3' },
// ]

const Projects = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [search, setSearch] = useState('')
    const [status, setStatus] = useState('');
    const [sortBy, setSortBy] = useState('createdAt')
    const [order, setOrder] = useState('desc')
    const debounceSearch = useDebounce(search, 400);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10)

    const [pagination, setPagination] = useState({
        currentPage:1,
        totalPages:0,
        totalProjects:0,
        limit:10,
        hasNextPage:false,
        hasPreviousPage:false
    })
    // console.log(
    //     buildProjectQueryParams({
    //         search: 'dashboard',
    //         status: 'active',
    //         sortBy: 'name',
    //         order: 'asc',
    //     })
    // );
    //     console.log(buildProjectQueryParams({
    //   search: '',
    //   status: '',
    // }));
    
    const fetchProjects = async (filters={}) => {
        try {
            setLoading(true);
            setError('')
            const queryString = buildProjectQueryParams(filters);

            const response = await apiRequest(`/projects?${queryString}`);
            const result = response.data; 
            console.log("result", result)
            setProjects(result.projects);// backend changes so we updated this..while adding pagination in backend query
            setPagination(result.pagination);

        } catch (error) {
            setError(error.message || 'Failed to fetch projects')
        } finally {
            setLoading(false);
        }
    }

    const navigate = useNavigate();
    function backToDashboard() {
        navigate('/')
    }

    const handleProjectCreated = async () => {
        await fetchProjects();
    }

    useEffect(() => {
        const controller = new AbortController();
        const loadProjects = async () => {
            try {
                setLoading(true);
                setError('');
                const queryString = buildProjectQueryParams({
                    search: debounceSearch,
                    status,
                    sortBy,
                    order,
                    page,
                    limit
                })

                const response = await apiRequest(`/projects?${queryString}`,
                    {
                        signal: controller.signal
                    }
                );
                 const result = response.data; 
                console.log("result", result)
                setProjects(result.projects);
                setPagination(result.pagination)
            } catch (error) {
                if (error.name == 'AbortError') {
                    return;
                }
                setError(error.message || 'Failed fetch projects')
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }
        loadProjects();
        // fetchProjects({
        //     search:debounceSearch,
        //     status,
        //     sortBy,
        //     order,
        // });
        return () => {
            controller.abort();
        };
    }, [debounceSearch, status, sortBy, order, page, limit]);

    const handleResetFilters  = ()=>{
        setSearch('');
        setStatus('')
        setSortBy('createdAt');
        setSearch('desc')
    }

    const handleSearchChange = (value) => {
        setSearch(value);
        setPage(1);
    }
    const handleStatusChange = (value) => {
        setStatus(value);
        setPage(1);
    }
    const handleSortByChange = (value) => {
        setSortBy(value);
        setPage(1);
    }
    const handleOrderChange = (value) => {
        setOrder(value);
        setPage(1);
    }

    const handlePageChange = (newPage) => {
        if (newPage < 1 || newPage > pagination.totalPages) {
            return;
        }
        setPage(newPage)
    }
    return (
        <div>
              {!loading && !error && (
                <p>Showing {projects.length}{' '}
                {projects.length === 1 ? 'project' : 'projects'}
                </p>
            )}
            {projects.length === 0 && !loading && !error && (
                <div className="empty-state">
                    {debounceSearch || status ? <>
                        {projects.length === 0 && (<p>No projects found.</p>)}
                        <button onClick={handleResetFilters}>Clear Filters</button>
                    </> :
                        <>
                            <h3>No projects yet</h3>
                            <p>Create your first project to get started.</p>
                            <button onClick={() => setIsCreateModalOpen(true)}>
                                Create Project
                            </button>
                        </>
                    }
                </div>
            )
            }

            {error && !loading && (
                <div className="error-state" role='alert'>
                    <p>{error}</p>
                    <button onClick={() => fetchProjects({
                        search: debounceSearch,
                        status,
                        sortBy,
                        order
                    })}>Try Again</button>
                </div>
            )}
            <ProjectFilters
                search={search}
                status={status}
                sortBy={sortBy}
                order={order}
                onSearchChange={handleSearchChange}
                onStatusChange={handleStatusChange}
                onSortChange={handleSortByChange}
                onOrderChange={handleOrderChange}
                onReset={handleResetFilters}
            />
            {!loading && !error && projects.length > 0 && (
                <div className="projects-grid">
                    {projects.map((project) =>
                        <ProjectCard
                            key={project._id}
                            project={project}
                        />
                    )}
                </div>
            )}

            {projects.length > 0 && (
                <ProjectPagination
                    pagination={pagination}
                    onPageChange={handlePageChange}
                />
            )}
            <div className='projects-page'>
                <div className="projects-headers">
                    <div>
                        <h1>Projects</h1>
                        <p>Manage and track all your projects in one place.</p>
                    </div>
                    <button type='button' onClick={()=> setIsCreateModalOpen(true)}>
                        +Create Project
                    </button>
                </div>

                <button onClick={backToDashboard}>Back to Dashboard</button>
                {projects.map((project) => (
                    <div key={project.id}>
                        <h3>ProjectName: {project.name}</h3>
                        <h3>Description: {project.description}</h3>

                        <Link to={`/projects/${project.id}`}>
                            View Project
                        </Link>
                    </div>

                )
                )}

                <div className="projects-content">
                    <p>Your projects will appear here.</p>
                </div>

                <div className="project-content">
                    {loading && <p>Loading projects....</p>}
                    {error && <p>{error}</p>}

                    {!loading && !error && !projects.length === 0 && (<p>No projects found. Create your first project.</p>)}

                    {!loading && !error && projects.length > 0 && (<p>Total Projects: {projects.length} </p>)}
                </div>
            </div>
            <CreateProjectModal isOpen={isCreateModalOpen} onClose={()=>setIsCreateModalOpen(false)}
                onProjectCreated={handleProjectCreated}
                />
        </div>
    )
}

export default Projects;