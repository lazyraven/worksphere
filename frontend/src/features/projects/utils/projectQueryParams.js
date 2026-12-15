export const buildProjectQueryParams = ({
    search = '',
    status = '',
    sortBy = 'createdAt',
    order = 'desc'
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

    return params.toString();
}