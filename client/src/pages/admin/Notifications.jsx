import { useEffect, useState } from "react";
import { CalendarClock, Mail, RefreshCw, Search, Send, Trash2 } from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../../api/axios.js";
import Modal from "../../components/Modal.jsx";
import Pagination from "../../components/Pagination.jsx";
import { TableSkeleton } from "../../components/Skeleton.jsx";
import useDebounce from "../../hooks/useDebounce.js";

const initialAnnouncement = { title: "", message: "", target: "ALL", department: "", employee: "", scheduledAt: "", sendEmail: true, sendNotification: true };

const Notifications = () => {
    const [tab, setTab] = useState("emails");
    const [logs, setLogs] = useState([]);
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({ total: 0, pages: 1, limit: 20 });
    const [modalOpen, setModalOpen] = useState(false);
    const [form, setForm] = useState(initialAnnouncement);
    const [submitting, setSubmitting] = useState(false);
    const [departments, setDepartments] = useState([]);
    const [employees, setEmployees] = useState([]);
    const debouncedSearch = useDebounce(search, 350);

    const loadLogs = async () => {
        setLoading(true);
        try {
            const response = await api.get("/notifications/logs", { params: { search: debouncedSearch || undefined, status: status || undefined, page, limit: 20 } });
            setLogs(response.data.logs);
            setPagination({ ...response.data, limit: 20 });
        } catch (error) {
            toast.error("Unable to load email history");
        } finally { setLoading(false); }
    };

    const loadAnnouncements = async () => {
        setLoading(true);
        try {
            const response = await api.get("/announcements", { params: { page: 1, limit: 30 } });
            setAnnouncements(response.data.announcements);
        } catch { toast.error("Unable to load announcements"); }
        finally { setLoading(false); }
    };

    useEffect(() => {
        Promise.all([api.get("/departments"), api.get("/employees")]).then(([departmentResponse, employeeResponse]) => {
            setDepartments(departmentResponse.data);
            setEmployees(Array.isArray(employeeResponse.data) ? employeeResponse.data : employeeResponse.data.data);
        }).catch(() => {});
    }, []);

    useEffect(() => { if (tab === "emails") loadLogs(); else loadAnnouncements(); }, [tab, page, debouncedSearch, status]);

    const resend = async (id) => {
        try { await api.post(`/notifications/logs/${id}/resend`); toast.success("Email resend processed"); loadLogs(); }
        catch (error) { toast.error(error.response?.data?.message || "Unable to resend email"); }
    };

    const createAnnouncement = async (event) => {
        event.preventDefault();
        setSubmitting(true);
        try {
            const payload = { ...form, scheduledAt: form.scheduledAt ? new Date(form.scheduledAt).toISOString() : null };
            const response = await api.post("/announcements", payload);
            toast.success(response.data.status === "SCHEDULED" ? "Announcement scheduled" : "Announcement sent");
            setForm(initialAnnouncement);
            setModalOpen(false);
            setTab("announcements");
            loadAnnouncements();
        } catch (error) { toast.error(error.response?.data?.message || "Unable to create announcement"); }
        finally { setSubmitting(false); }
    };

    const cancelAnnouncement = async (id) => {
        try { await api.put(`/announcements/${id}/cancel`); toast.success("Scheduled announcement cancelled"); loadAnnouncements(); }
        catch (error) { toast.error(error.response?.data?.message || "Unable to cancel announcement"); }
    };

    return (
        <div className="animate-fade-in">
            <div className="page-header flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div><h1 className="page-title">Communication Center</h1><p className="page-subtitle">Review delivery history and manage company announcements.</p></div>
                <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center gap-2"><Send size={16} /> New Announcement</button>
            </div>

            <div className="flex gap-5 border-b border-slate-200 dark:border-slate-800 mb-6">
                {[{ key: "emails", label: "Email History", icon: Mail }, { key: "announcements", label: "Announcements", icon: CalendarClock }].map(({ key, label, icon: Icon }) => <button key={key} onClick={() => { setTab(key); setPage(1); }} className={`pb-3 px-1 text-sm font-medium flex items-center gap-2 border-b-2 ${tab === key ? "border-indigo-600 text-indigo-600 dark:text-indigo-300" : "border-transparent text-slate-500 dark:text-slate-400"}`}><Icon size={16} />{label}</button>)}
            </div>

            {tab === "emails" && <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6"><div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search recipient, subject, or template" className="pl-9" /></div><select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option value="">All statuses</option><option value="SENT">Sent</option><option value="FAILED">Failed</option><option value="SIMULATED">Simulated</option></select></div>
                {loading ? <TableSkeleton columns={6} /> : <div className="card overflow-x-auto dark:bg-slate-900 dark:border-slate-800"><table className="table-modern"><thead><tr><th>Recipient</th><th>Subject</th><th>Template</th><th>Status</th><th>Sent At</th><th>Action</th></tr></thead><tbody>{logs.map((log) => <tr key={log._id}><td className="font-medium text-slate-900 dark:text-slate-100">{log.recipient}</td><td className="text-slate-600 dark:text-slate-300">{log.subject}</td><td className="text-slate-500 dark:text-slate-400">{log.template}</td><td><span className={`badge ${log.status === "FAILED" ? "badge-danger" : log.status === "SIMULATED" ? "badge-warning" : "badge-success"}`}>{log.status}</span></td><td className="text-slate-500 dark:text-slate-400">{new Date(log.createdAt).toLocaleString()}</td><td>{log.status === "FAILED" && <button onClick={() => resend(log._id)} className="text-indigo-600 dark:text-indigo-300 text-sm font-medium flex items-center gap-1"><RefreshCw size={14} /> Resend</button>}</td></tr>)}{logs.length === 0 && <tr><td colSpan={6} className="text-center text-slate-500 py-10">No email logs found.</td></tr>}</tbody></table></div>}
                <Pagination page={page} pages={pagination.pages} total={pagination.total} limit={20} onPageChange={setPage} />
            </>}

            {tab === "announcements" && (loading ? <TableSkeleton columns={5} /> : <div className="card overflow-x-auto dark:bg-slate-900 dark:border-slate-800"><table className="table-modern"><thead><tr><th>Title</th><th>Target</th><th>Channels</th><th>Schedule</th><th>Status</th><th>Action</th></tr></thead><tbody>{announcements.map((announcement) => <tr key={announcement._id}><td><p className="font-medium text-slate-900 dark:text-slate-100">{announcement.title}</p><p className="text-xs text-slate-500 truncate max-w-72">{announcement.message}</p></td><td className="text-slate-600 dark:text-slate-300">{announcement.target === "DEPARTMENT" ? announcement.department : announcement.target === "EMPLOYEE" ? `${announcement.employee?.firstName || ""} ${announcement.employee?.lastName || ""}` : announcement.target}</td><td className="text-slate-600 dark:text-slate-300">{[announcement.sendEmail && "Email", announcement.sendNotification && "In-app"].filter(Boolean).join(" + ")}</td><td className="text-slate-600 dark:text-slate-300">{announcement.scheduledAt ? new Date(announcement.scheduledAt).toLocaleString() : "Sent now"}</td><td><span className={`badge ${announcement.status === "FAILED" || announcement.status === "CANCELLED" ? "badge-danger" : announcement.status === "SENT" ? "badge-success" : "badge-warning"}`}>{announcement.status}</span></td><td>{announcement.status === "SCHEDULED" && <button onClick={() => cancelAnnouncement(announcement._id)} className="text-rose-600 text-sm font-medium flex items-center gap-1"><Trash2 size={14} /> Cancel</button>}</td></tr>)}{announcements.length === 0 && <tr><td colSpan={6} className="text-center text-slate-500 py-10">No announcements created yet.</td></tr>}</tbody></table></div>)}

            <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Company Announcement" wide>
                <form onSubmit={createAnnouncement} className="space-y-4"><div><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Title</label><input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required /></div><div><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Message</label><textarea rows={5} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} required /></div><div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Audience</label><select value={form.target} onChange={(event) => setForm({ ...form, target: event.target.value, department: "", employee: "" })}><option value="ALL">All Employees</option><option value="ACTIVE">Active Employees</option><option value="DEPARTMENT">Specific Department</option><option value="EMPLOYEE">Individual Employee</option></select></div><div><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Send Time</label><input type="datetime-local" value={form.scheduledAt} min={new Date().toISOString().slice(0, 16)} onChange={(event) => setForm({ ...form, scheduledAt: event.target.value })} /><p className="text-xs text-slate-500 mt-1">Leave blank to send now.</p></div>{form.target === "DEPARTMENT" && <div className="sm:col-span-2"><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Department</label><select value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })} required><option value="">Select department</option>{departments.map((department) => <option key={department._id} value={department.name}>{department.name}</option>)}</select></div>}{form.target === "EMPLOYEE" && <div className="sm:col-span-2"><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Employee</label><select value={form.employee} onChange={(event) => setForm({ ...form, employee: event.target.value })} required><option value="">Select employee</option>{employees.map((employee) => <option key={employee._id} value={employee._id}>{employee.firstName} {employee.lastName} — {employee.email}</option>)}</select></div>}</div><div className="flex gap-6"><label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200"><input className="w-auto" type="checkbox" checked={form.sendEmail} onChange={(event) => setForm({ ...form, sendEmail: event.target.checked })} />Send email</label><label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200"><input className="w-auto" type="checkbox" checked={form.sendNotification} onChange={(event) => setForm({ ...form, sendNotification: event.target.checked })} />Create in-app notification</label></div><div className="flex justify-end gap-3 pt-2"><button type="button" onClick={() => setModalOpen(false)} className="btn-secondary dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200">Cancel</button><button type="submit" disabled={submitting} className="btn-primary">{submitting ? "Saving..." : form.scheduledAt ? "Schedule Announcement" : "Send Announcement"}</button></div></form>
            </Modal>
        </div>
    );
};

export default Notifications;
