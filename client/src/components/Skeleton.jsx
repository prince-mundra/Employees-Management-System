const shimmer = "animate-pulse rounded-md bg-slate-200 dark:bg-slate-700";

export const CardSkeleton = () => (
    <div className="card p-6 dark:bg-slate-800 dark:border-slate-700">
        <div className="flex justify-between gap-4">
            <div className="space-y-3 flex-1">
                <div className={`${shimmer} h-3 w-2/3`} />
                <div className={`${shimmer} h-8 w-1/3`} />
            </div>
            <div className={`${shimmer} h-12 w-12`} />
        </div>
    </div>
);

export const DashboardSkeleton = ({ cards = 4 }) => (
    <div className="space-y-8 animate-pulse">
        <div className="space-y-3">
            <div className={`${shimmer} h-8 w-48`} />
            <div className={`${shimmer} h-4 w-72`} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: cards }, (_, index) => <CardSkeleton key={index} />)}
        </div>
    </div>
);

export const TableSkeleton = ({ rows = 6, columns = 5 }) => (
    <div className="card overflow-hidden dark:bg-slate-800 dark:border-slate-700">
        <div className="p-5 space-y-4">
            {Array.from({ length: rows }, (_, rowIndex) => (
                <div key={rowIndex} className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
                    {Array.from({ length: columns }, (_, columnIndex) => (
                        <div key={columnIndex} className={`${shimmer} h-5 ${columnIndex === 0 ? "w-4/5" : "w-full"}`} />
                    ))}
                </div>
            ))}
        </div>
    </div>
);

export const EmployeeGridSkeleton = ({ cards = 6 }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: cards }, (_, index) => (
            <div key={index} className="card p-6 space-y-5 dark:bg-slate-800 dark:border-slate-700">
                <div className="flex justify-between">
                    <div className={`${shimmer} h-12 w-12`} />
                    <div className={`${shimmer} h-8 w-16`} />
                </div>
                <div className="space-y-2">
                    <div className={`${shimmer} h-5 w-2/3`} />
                    <div className={`${shimmer} h-4 w-1/2`} />
                </div>
                <div className={`${shimmer} h-16 w-full`} />
            </div>
        ))}
    </div>
);

export default DashboardSkeleton;
