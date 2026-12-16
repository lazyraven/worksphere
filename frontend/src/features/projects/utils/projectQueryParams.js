export const buildProjectQueryParams = ({
    search = '',
    status = '',
    sortBy = 'createdAt',
    order = 'desc',
    page = 1,
    limit = 10
}) => {
    const params = new URLSearchParams();

    if (search.trim()) {
        params.set('search', search.trim());
    }
    if (status) {
        params.set('status', status);
    }
    params.set('sortBy', sortBy);
    params.set('order', order);
    params.set('page', page);
    params.set('limit', limit);

    return params.toString();
}