import { useEffect, useState } from "react";
import { Download, FileText, Plus } from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../../api/axios.js";
import Modal from "../../components/Modal.jsx";
import Pagination from "../../components/Pagination.jsx";
import { TableSkeleton } from "../../components/Skeleton.jsx";

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const initialForm = { employeeId: "", month: new Date().getMonth() + 1, year: new Date().getFullYear(), basicSalary: "", allowances: "", deductions: "" };

const Payroll = () => {
    const [payslips, setPayslips] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ employeeId: "", month: "", year: "", sort: "newest" });
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({ total: 0, pages: 1, limit: 10 });
    const [modalOpen, setModalOpen] = useState(false);
    const [form, setForm] = useState(initialForm);
    const [error, setError] = useState("");

    const load = async () => {
        setLoading(true);
        try {
            const [payslipResponse, employeeResponse] = await Promise.all([
                api.get("/payslips", { params: { ...filters, employeeId: filters.employeeId || undefined, month: filters.month || undefined, year: filters.year || undefined, page, limit: 10 } }),
                api.get("/employees"),
            ]);
            setPayslips(payslipResponse.data.data || payslipResponse.data);
            setPagination(payslipResponse.data.data ? { ...payslipResponse.data, limit: 10 } : { total: payslipResponse.data.length, pages: 1, limit: 10 });
            setEmployees(Array.isArray(employeeResponse.data) ? employeeResponse.data : employeeResponse.data.data);
        } catch { toast.error("Unable to load payroll data"); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, [filters, page]);
    const updateFilter = (key, value) => { setFilters({ ...filters, [key]: value }); setPage(1); };
    const openCreate = () => { setForm(initialForm); setError(""); setModalOpen(true); };
    const changeEmployee = (employeeId) => { const employee = employees.find((item) => item._id === employeeId); setForm({ ...form, employeeId, basicSalary: employee?.basicSalary ?? "", allowances: employee?.allowances ?? "", deductions: employee?.deductions ?? "" }); };
    const generatePayslip = async (event) => { event.preventDefault(); setError(""); try { await api.post("/payslips", form); toast.success("Payslip generated and notification sent"); setModalOpen(false); load(); } catch (requestError) { setError(requestError.response?.data?.message || "Unable to generate payslip"); } };
    const exportReport = async (format) => { try { const response = await api.get("/payslips/export", { params: { ...filters, format }, responseType: "blob" }); const url = URL.createObjectURL(new Blob([response.data])); const anchor = document.createElement("a"); anchor.href = url; anchor.download = `payslips.${format}`; anchor.click(); URL.revokeObjectURL(url); toast.success(`Payroll ${format.toUpperCase()} export downloaded`); } catch { toast.error("Unable to export payroll"); } };

    return <div className="animate-fade-in"><div className="page-header flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div><h1 className="page-title">Payroll</h1><p className="page-subtitle">Generate, filter, and export employee payslips.</p></div><div className="flex gap-2"><button onClick={() => exportReport("csv")} className="btn-secondary flex items-center gap-2 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"><Download size={16} />CSV</button><button onClick={() => exportReport("pdf")} className="btn-secondary flex items-center gap-2 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"><FileText size={16} />PDF</button><button onClick={openCreate} className="btn-primary flex items-center gap-2"><Plus size={16} />Generate Payslip</button></div></div><div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-6"><select value={filters.employeeId} onChange={(event) => updateFilter("employeeId", event.target.value)}><option value="">All employees</option>{employees.map((employee) => <option key={employee._id} value={employee._id}>{employee.firstName} {employee.lastName}</option>)}</select><select value={filters.month} onChange={(event) => updateFilter("month", event.target.value)}><option value="">All months</option>{months.map((month, index) => <option key={month} value={index + 1}>{month}</option>)}</select><input type="number" value={filters.year} onChange={(event) => updateFilter("year", event.target.value)} placeholder="Year" /><select value={filters.sort} onChange={(event) => updateFilter("sort", event.target.value)}><option value="newest">Newest</option><option value="oldest">Oldest</option></select></div>{loading ? <TableSkeleton columns={6} /> : <div className="card overflow-x-auto dark:bg-slate-900 dark:border-slate-800"><table className="table-modern"><thead><tr><th>Employee</th><th>Period</th><th>Basic</th><th>Allowances</th><th>Deductions</th><th>Net Salary</th></tr></thead><tbody>{payslips.map((payslip) => <tr key={payslip._id}><td className="font-medium text-slate-900 dark:text-slate-100">{payslip.employeeId ? `${payslip.employeeId.firstName} ${payslip.employeeId.lastName}` : "—"}</td><td>{months[payslip.month - 1]} {payslip.year}</td><td>${Number(payslip.basicSalary).toLocaleString()}</td><td>${Number(payslip.allowances).toLocaleString()}</td><td>${Number(payslip.deductions).toLocaleString()}</td><td className="font-semibold text-slate-900 dark:text-slate-100">${Number(payslip.netSalary).toLocaleString()}</td></tr>)}{payslips.length === 0 && <tr><td colSpan={6} className="text-center text-slate-500 py-10">No payslips match your filters.</td></tr>}</tbody></table></div>}<Pagination page={page} pages={pagination.pages} total={pagination.total} limit={10} onPageChange={setPage} /><Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Generate Payslip"><form onSubmit={generatePayslip} className="space-y-4"><div><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Employee</label><select value={form.employeeId} onChange={(event) => changeEmployee(event.target.value)} required><option value="">Select employee</option>{employees.map((employee) => <option key={employee._id} value={employee._id}>{employee.firstName} {employee.lastName}</option>)}</select></div><div className="grid grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Month</label><select value={form.month} onChange={(event) => setForm({ ...form, month: Number(event.target.value) })}>{months.map((month, index) => <option key={month} value={index + 1}>{month}</option>)}</select></div><div><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Year</label><input type="number" value={form.year} onChange={(event) => setForm({ ...form, year: Number(event.target.value) })} /></div></div><div className="grid grid-cols-3 gap-4">{[{ key: "basicSalary", label: "Basic" }, { key: "allowances", label: "Allowances" }, { key: "deductions", label: "Deductions" }].map(({ key, label }) => <div key={key}><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">{label}</label><input type="number" value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} /></div>)}</div>{error && <p className="text-sm text-rose-600">{error}</p>}<div className="flex justify-end gap-3 pt-2"><button type="button" onClick={() => setModalOpen(false)} className="btn-secondary dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200">Cancel</button><button type="submit" className="btn-primary">Generate</button></div></form></Modal></div>;
};

export default Payroll;
