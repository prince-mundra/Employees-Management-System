import { useEffect, useState } from "react";
import { Check, Download, FileText, Search, X } from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../../api/axios.js";
import Badge from "../../components/Badge.jsx";
import Pagination from "../../components/Pagination.jsx";
import { TableSkeleton } from "../../components/Skeleton.jsx";

const AdminLeaveRequests = () => {
    const [leaves, setLeaves] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ status: "", department: "", date: "", sort: "newest" });
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({ total: 0, pages: 1, limit: 10 });

    const load = async () => {
        setLoading(true);
        try {
            const response = await api.get("/leaves", { params: { ...filters, status: filters.status || undefined, department: filters.department || undefined, date: filters.date || undefined, page, limit: 10 } });
            setLeaves(response.data.data || response.data);
            setPagination(response.data.data ? { ...response.data, limit: 10 } : { total: response.data.length, pages: 1, limit: 10 });
        } catch { toast.error("Unable to load leave requests"); }
        finally { setLoading(false); }
    };

    useEffect(() => { api.get("/departments").then((response) => setDepartments(response.data)).catch(() => {}); }, []);
    useEffect(() => { load(); }, [filters, page]);

    const updateFilter = (key, value) => { setFilters({ ...filters, [key]: value }); setPage(1); };
    const updateStatus = async (id, status) => {
        try { await api.put(`/leaves/${id}/status`, { status }); toast.success(`Leave request ${status.toLowerCase()}`); load(); }
        catch (error) { toast.error(error.response?.data?.message || "Unable to update leave request"); }
    };
    const exportReport = async (format) => {
        try { const response = await api.get("/leaves/export", { params: { ...filters, format }, responseType: "blob" }); const url = URL.createObjectURL(new Blob([response.data])); const anchor = document.createElement("a"); anchor.href = url; anchor.download = `leave-requests.${format}`; anchor.click(); URL.revokeObjectURL(url); toast.success(`Leave ${format.toUpperCase()} export downloaded`); }
        catch { toast.error("Unable to export leave requests"); }
    };

    return <div className="animate-fade-in"><div className="page-header flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div><h1 className="page-title">Leave Management</h1><p className="page-subtitle">Review employee leave requests and notify them of your decision.</p></div><div className="flex gap-2"><button onClick={() => exportReport("csv")} className="btn-secondary flex items-center gap-2 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"><Download size={16} />CSV</button><button onClick={() => exportReport("pdf")} className="btn-secondary flex items-center gap-2 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"><FileText size={16} />PDF</button></div></div><div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-6"><select value={filters.status} onChange={(event) => updateFilter("status", event.target.value)}><option value="">All statuses</option><option value="PENDING">Pending</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option></select><select value={filters.department} onChange={(event) => updateFilter("department", event.target.value)}><option value="">All departments</option>{departments.map((department) => <option key={department._id} value={department.name}>{department.name}</option>)}</select><input type="date" value={filters.date} onChange={(event) => updateFilter("date", event.target.value)} /><select value={filters.sort} onChange={(event) => updateFilter("sort", event.target.value)}><option value="newest">Newest</option><option value="oldest">Oldest</option></select></div>{loading ? <TableSkeleton columns={6} /> : <div className="card overflow-x-auto dark:bg-slate-900 dark:border-slate-800"><table className="table-modern"><thead><tr><th>Employee</th><th>Type</th><th>Dates</th><th>Reason</th><th>Status</th><th>Actions</th></tr></thead><tbody>{leaves.map((leave) => <tr key={leave._id}><td className="font-medium text-slate-900 dark:text-slate-100">{leave.employeeId ? `${leave.employeeId.firstName} ${leave.employeeId.lastName}` : "—"}</td><td className="text-slate-600 dark:text-slate-300">{leave.type}</td><td className="text-slate-600 dark:text-slate-300 whitespace-nowrap">{new Date(leave.startDate).toLocaleDateString()} — {new Date(leave.endDate).toLocaleDateString()}</td><td className="max-w-72 truncate text-slate-600 dark:text-slate-300">{leave.reason}</td><td><Badge status={leave.status} /></td><td>{leave.status === "PENDING" && <div className="flex gap-2"><button onClick={() => updateStatus(leave._id, "APPROVED")} className="p-2 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300" title="Approve"><Check size={16} /></button><button onClick={() => updateStatus(leave._id, "REJECTED")} className="p-2 rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300" title="Reject"><X size={16} /></button></div>}</td></tr>)}{leaves.length === 0 && <tr><td colSpan={6} className="text-center text-slate-500 py-10">No leave requests match your filters.</td></tr>}</tbody></table></div>}<Pagination page={page} pages={pagination.pages} total={pagination.total} limit={10} onPageChange={setPage} /></div>;
};

export default AdminLeaveRequests;
