import { useEffect, useState } from "react";
import { CalendarCheck, Clock3, LogIn, LogOut, Timer } from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../../api/axios.js";
import Badge from "../../components/Badge.jsx";
import { CardSkeleton, TableSkeleton } from "../../components/Skeleton.jsx";

const formatTime = (date) => date ? new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—";
const workingHours = (record) => record?.workingHours != null ? `${Math.floor(record.workingHours)}h ${Math.round((record.workingHours % 1) * 60)}m` : "—";

const EmployeeAttendance = () => {
    const [records, setRecords] = useState([]);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);

    const load = async () => {
        setLoading(true);
        try {
            const [recordsResponse, summaryResponse] = await Promise.all([api.get("/attendance/me"), api.get("/attendance/me/summary")]);
            setRecords(recordsResponse.data);
            setSummary(summaryResponse.data);
        } catch { toast.error("Unable to load attendance data"); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);

    const submitAttendance = async (endpoint, successMessage) => {
        setBusy(true);
        try { await api.post(endpoint); toast.success(successMessage); await load(); }
        catch (error) { toast.error(error.response?.data?.message || "Attendance action failed"); }
        finally { setBusy(false); }
    };

    if (loading || !summary) return <div className="space-y-6"><div className="grid grid-cols-1 md:grid-cols-3 gap-5"><CardSkeleton /><CardSkeleton /><CardSkeleton /></div><TableSkeleton /></div>;
    const today = summary.today;

    return (
        <div className="animate-fade-in space-y-6">
            <div className="page-header"><h1 className="page-title">Attendance</h1><p className="page-subtitle">Track your workday status and monthly attendance performance.</p></div>

            <section className="card p-6 border-l-4 border-l-indigo-600 dark:bg-slate-900 dark:border-y-slate-800 dark:border-r-slate-800">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                    <div><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Today's Status</p><p className="mt-2 text-xl font-semibold text-slate-900 dark:text-white">{today?.checkIn ? `Checked in at ${formatTime(today.checkIn)}` : "You have not checked in yet"}</p><p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{today?.checkOut ? `Checked out at ${formatTime(today.checkOut)} · ${workingHours(today)}` : today?.checkIn ? "Your attendance session is currently open." : "Start your workday by checking in."}</p></div>
                    <div className="flex flex-wrap gap-3"><button onClick={() => submitAttendance("/attendance/check-in", "Checked in successfully")} disabled={busy || Boolean(today?.checkIn)} className="btn-primary flex items-center gap-2 disabled:opacity-50"><LogIn size={16} /> Check In</button><button onClick={() => submitAttendance("/attendance/check-out", "Checked out successfully")} disabled={busy || !today?.checkIn || Boolean(today?.checkOut)} className="btn-secondary dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 flex items-center gap-2 disabled:opacity-50"><LogOut size={16} /> Check Out</button></div>
                </div>
            </section>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5"><div className="card p-5 dark:bg-slate-900 dark:border-slate-800"><CalendarCheck className="text-indigo-600 dark:text-indigo-300 mb-3" size={22} /><p className="text-sm text-slate-500">Monthly Attendance</p><p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{summary.attendancePercentage}%</p><p className="text-xs text-slate-500 mt-1">{summary.presentDays} of {summary.expectedWorkingDays} working days</p></div><div className="card p-5 dark:bg-slate-900 dark:border-slate-800"><Timer className="text-emerald-600 dark:text-emerald-300 mb-3" size={22} /><p className="text-sm text-slate-500">Working Hours</p><p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{summary.totalWorkingHours}h</p><p className="text-xs text-slate-500 mt-1">Total for this month</p></div><div className="card p-5 dark:bg-slate-900 dark:border-slate-800"><Clock3 className="text-amber-600 dark:text-amber-300 mb-3" size={22} /><p className="text-sm text-slate-500">Late Arrivals</p><p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{summary.lateDays}</p><p className="text-xs text-slate-500 mt-1">Recorded this month</p></div></div>

            <div className="card overflow-x-auto dark:bg-slate-900 dark:border-slate-800"><table className="table-modern"><thead><tr><th>Date</th><th>Check In</th><th>Check Out</th><th>Hours</th><th>Flags</th><th>Status</th></tr></thead><tbody>{records.map((record) => <tr key={record._id}><td className="font-medium text-slate-900 dark:text-slate-100">{new Date(record.date).toLocaleDateString()}</td><td className="text-slate-600 dark:text-slate-300">{formatTime(record.checkIn)}</td><td className="text-slate-600 dark:text-slate-300">{formatTime(record.checkOut)}</td><td className="text-slate-600 dark:text-slate-300">{workingHours(record)}</td><td className="text-xs text-slate-500">{[record.isLate && `${record.lateMinutes}m late`, record.earlyCheckout && `${record.earlyCheckoutMinutes}m early`].filter(Boolean).join(" · ") || "—"}</td><td><Badge status={record.status} /></td></tr>)}{records.length === 0 && <tr><td colSpan={6} className="text-center text-slate-500 py-10">No attendance records yet.</td></tr>}</tbody></table></div>
        </div>
    );
};

export default EmployeeAttendance;
