const Pagination = ({ page, pages, total, limit = 10, onPageChange }) => {
    if (!pages || pages <= 1) return null;

    return (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-6">
            <p className="text-sm text-slate-500 dark:text-slate-400">
                Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
            </p>
            <div className="flex items-center gap-2">
                <button onClick={() => onPageChange(page - 1)} disabled={page === 1} className="btn-secondary px-3 py-2 disabled:opacity-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200">
                    Previous
                </button>
                <span className="px-3 text-sm font-medium text-slate-700 dark:text-slate-200">{page} / {pages}</span>
                <button onClick={() => onPageChange(page + 1)} disabled={page === pages} className="btn-secondary px-3 py-2 disabled:opacity-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200">
                    Next
                </button>
            </div>
        </div>
    );
};

export default Pagination;
