import { useEffect, useState } from "react";
import { Download, FileText } from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../../api/axios.js";
import Badge from "../../components/Badge.jsx";
import Pagination from "../../components/Pagination.jsx";
import { TableSkeleton } from "../../components/Skeleton.jsx";

const formatTime = (date) => date ? new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—";

const AdminAttendance = () => {
    const [records, setRecords] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ date: "", department: "", status: "", sort: "newest" });
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({ total: 0, pages: 1, limit: 10 });

    const load = async () => {
        setLoading(true);
        try {
            const response = await api.get("/attendance", { params: { ...filters, date: filters.date || undefined, department: filters.department || undefined, status: filters.status || undefined, page, limit: 10 } });
            setRecords(response.data.data || response.data);
            setPagination(response.data.data ? { ...response.data, limit: 10 } : { total: response.data.length, pages: 1, limit: 10 });
        } catch { toast.error("Unable to load attendance records"); }
        finally { setLoading(false); }
    };

    useEffect(() => { api.get("/departments").then((response) => setDepartments(response.data)).catch(() => {}); }, []);
    useEffect(() => { load(); }, [filters, page]);

    const updateFilter = (key, value) => { setFilters({ ...filters, [key]: value }); setPage(1); };
    const exportReport = async (format) => {
        try {
            const response = await api.get("/attendance/export", { params: { ...filters, format }, responseType: "blob" });
            const url = URL.createObjectURL(new Blob([response.data]));
            const anchor = document.createElement("a"); anchor.href = url; anchor.download = `attendance.${format}`; anchor.click(); URL.revokeObjectURL(url);
            toast.success(`Attendance ${format.toUpperCase()} export downloaded`);
        } catch { toast.error("Unable to export attendance"); }
    };

    return <div className="animate-fade-in"><div className="page-header flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div><h1 className="page-title">Attendance</h1><p className="page-subtitle">Review time records, late arrivals, and checkout details.</p></div><div className="flex gap-2"><button onClick={() => exportReport("csv")} className="btn-secondary flex items-center gap-2 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"><Download size={16} />CSV</button><button onClick={() => exportReport("pdf")} className="btn-secondary flex items-center gap-2 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"><FileText size={16} />PDF</button></div></div><div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-6"><input type="date" value={filters.date} onChange={(event) => updateFilter("date", event.target.value)} /><select value={filters.department} onChange={(event) => updateFilter("department", event.target.value)}><option value="">All departments</option>{departments.map((department) => <option key={department._id} value={department.name}>{department.name}</option>)}</select><select value={filters.status} onChange={(event) => updateFilter("status", event.target.value)}><option value="">All statuses</option><option value="PRESENT">Present</option><option value="LATE">Late</option><option value="ABSENT">Absent</option></select><select value={filters.sort} onChange={(event) => updateFilter("sort", event.target.value)}><option value="newest">Newest</option><option value="oldest">Oldest</option></select></div>{loading ? <TableSkeleton columns={8} /> : <div className="card overflow-x-auto dark:bg-slate-900 dark:border-slate-800"><table className="table-modern"><thead><tr><th>Employee</th><th>Department</th><th>Date</th><th>Check In</th><th>Check Out</th><th>Hours</th><th>Flags</th><th>Status</th></tr></thead><tbody>{records.map((record) => <tr key={record._id}><td className="font-medium text-slate-900 dark:text-slate-100">{record.employeeId ? `${record.employeeId.firstName} ${record.employeeId.lastName}` : "—"}</td><td className="text-slate-600 dark:text-slate-300">{record.employeeId?.department || "—"}</td><td className="text-slate-600 dark:text-slate-300">{new Date(record.date).toLocaleDateString()}</td><td>{formatTime(record.checkIn)}</td><td>{formatTime(record.checkOut)}</td><td>{record.workingHours ?? "—"}</td><td className="text-xs text-slate-500">{[record.isLate && `${record.lateMinutes}m late`, record.earlyCheckout && `${record.earlyCheckoutMinutes}m early`].filter(Boolean).join(" · ") || "—"}</td><td><Badge status={record.status} /></td></tr>)}{records.length === 0 && <tr><td colSpan={8} className="text-center text-slate-500 py-10">No attendance records match your filters.</td></tr>}</tbody></table></div>}<Pagination page={page} pages={pagination.pages} total={pagination.total} limit={10} onPageChange={setPage} /></div>;
};

export default AdminAttendance;
