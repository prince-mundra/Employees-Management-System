const statusMap = {
    ACTIVE: "badge-success",
    ON_LEAVE: "badge-warning",
    TERMINATED: "badge-danger",
    PENDING: "badge-warning",
    APPROVED: "badge-success",
    REJECTED: "badge-danger",
    PRESENT: "badge-success",
    ABSENT: "badge-danger",
    LATE: "badge-warning",
};

const Badge = ({ status }) => (
    <span className={`badge ${statusMap[status] || "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}>{status}</span>
);

export default Badge;
