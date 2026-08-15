import { useEffect, useState } from "react";
import { Download, FileText, Plus, Pencil, Search, Trash2 } from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../../api/axios.js";
import Modal from "../../components/Modal.jsx";
import Badge from "../../components/Badge.jsx";
import Pagination from "../../components/Pagination.jsx";
import { EmployeeGridSkeleton } from "../../components/Skeleton.jsx";
import useDebounce from "../../hooks/useDebounce.js";

const emptyForm = {
    firstName: "", lastName: "", email: "", password: "", phone: "", department: "", position: "",
    basicSalary: "", allowances: "", deductions: "", employmentStatus: "ACTIVE",
};

const Employees = () => {
    const [employees, setEmployees] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [departmentFilter, setDepartmentFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [sort, setSort] = useState("newest");
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({ total: 0, pages: 1, limit: 9 });
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [error, setError] = useState("");
    const debouncedSearch = useDebounce(search, 350);

    const loadEmployees = async () => {
        setLoading(true);
        try {
            const response = await api.get("/employees", {
                params: {
                    page,
                    limit: 9,
                    search: debouncedSearch || undefined,
                    department: departmentFilter || undefined,
                    status: statusFilter || undefined,
                    sort,
                },
            });
            const payload = response.data;
            setEmployees(Array.isArray(payload) ? payload : payload.data);
            setPagination(Array.isArray(payload) ? { total: payload.length, pages: 1, limit: 9 } : payload);
        } catch (requestError) {
            toast.error(requestError.response?.data?.message || "Unable to load employees");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        api.get("/departments").then((response) => setDepartments(response.data)).catch(() => {});
    }, []);

    useEffect(() => {
        loadEmployees();
    }, [page, debouncedSearch, departmentFilter, statusFilter, sort]);

    const resetFilters = () => {
        setSearch("");
        setDepartmentFilter("");
        setStatusFilter("");
        setSort("newest");
        setPage(1);
    };

    const openCreate = () => {
        setEditing(null);
        setForm(emptyForm);
        setError("");
        setModalOpen(true);
    };

    const openEdit = (employee) => {
        setEditing(employee);
        setForm({ ...emptyForm, ...employee, password: "" });
        setError("");
        setModalOpen(true);
    };

    const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        try {
            if (editing) {
                await api.put(`/employees/${editing._id}`, form);
                toast.success("Employee updated successfully");
            } else {
                await api.post("/employees", form);
                toast.success("Employee added and welcome email created");
            }
            setModalOpen(false);
            loadEmployees();
        } catch (requestError) {
            setError(requestError.response?.data?.message || "Unable to save employee");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Remove this employee?")) return;
        try {
            await api.delete(`/employees/${id}`);
            toast.success("Employee removed");
            if (employees.length === 1 && page > 1) setPage((currentPage) => currentPage - 1);
            else loadEmployees();
        } catch (requestError) {
            toast.error(requestError.response?.data?.message || "Unable to remove employee");
        }
    };

    const exportEmployees = async (format) => {
        try {
            const response = await api.get("/employees/export", {
                params: { format, department: departmentFilter || undefined, status: statusFilter || undefined, sort },
                responseType: "blob",
            });
            const url = URL.createObjectURL(new Blob([response.data]));
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = `employees.${format}`;
            anchor.click();
            URL.revokeObjectURL(url);
            toast.success(`Employee ${format.toUpperCase()} export downloaded`);
        } catch {
            toast.error("Unable to export employees");
        }
    };

    return (
        <div className="animate-fade-in">
            <div className="page-header flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                    <h1 className="page-title">Employees</h1>
                    <p className="page-subtitle">Manage your team members with advanced search and exports.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button onClick={() => exportEmployees("csv")} className="btn-secondary flex items-center gap-2 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"><Download size={16} /> CSV</button>
                    <button onClick={() => exportEmployees("pdf")} className="btn-secondary flex items-center gap-2 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"><FileText size={16} /> PDF</button>
                    <button onClick={openCreate} className="btn-primary flex items-center gap-2"><Plus size={16} /> Add Employee</button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3 mb-6">
                <div className="relative xl:col-span-2">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search employees..." className="pl-9 dark:bg-slate-900 dark:border-slate-700 dark:text-white" />
                </div>
                <select value={departmentFilter} onChange={(event) => { setDepartmentFilter(event.target.value); setPage(1); }} className="dark:bg-slate-900 dark:border-slate-700 dark:text-white">
                    <option value="">All departments</option>
                    {departments.map((department) => <option key={department._id} value={department.name}>{department.name}</option>)}
                </select>
                <select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }} className="dark:bg-slate-900 dark:border-slate-700 dark:text-white">
                    <option value="">All statuses</option><option value="ACTIVE">Active</option><option value="ON_LEAVE">On Leave</option><option value="TERMINATED">Terminated</option>
                </select>
                <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} className="dark:bg-slate-900 dark:border-slate-700 dark:text-white">
                    <option value="newest">Newest</option><option value="oldest">Oldest</option><option value="alphabetical">Alphabetical</option>
                </select>
            </div>
            {(search || departmentFilter || statusFilter || sort !== "newest") && <button onClick={resetFilters} className="text-sm text-indigo-600 hover:text-indigo-700 dark:text-indigo-300 mb-5">Clear filters</button>}

            {loading ? <EmployeeGridSkeleton /> : employees.length === 0 ? (
                <div className="card p-12 text-center dark:bg-slate-900 dark:border-slate-800"><p className="text-slate-500">No employees match the selected filters.</p></div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {employees.map((employee) => (
                        <div key={employee._id} className="card card-hover p-6 flex flex-col dark:bg-slate-900 dark:border-slate-800">
                            <div className="flex items-start justify-between mb-4">
                                <div className="w-12 h-12 rounded-lg bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300 flex items-center justify-center font-bold text-lg">{employee.firstName[0]}{employee.lastName[0]}</div>
                                <div className="flex items-center gap-1">
                                    <button onClick={() => openEdit(employee)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md"><Pencil size={16} /></button>
                                    <button onClick={() => handleDelete(employee._id)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md"><Trash2 size={16} /></button>
                                </div>
                            </div>
                            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{employee.firstName} {employee.lastName}</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{employee.position}</p>
                            <div className="space-y-3 mb-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                                <div><p className="text-xs text-slate-500 uppercase tracking-wide font-medium">Department</p><p className="text-sm text-slate-900 dark:text-slate-100">{employee.department}</p></div>
                                <div><p className="text-xs text-slate-500 uppercase tracking-wide font-medium">Email</p><p className="text-sm text-slate-900 dark:text-slate-100 truncate">{employee.email}</p></div>
                            </div>
                            <div className="mt-auto"><Badge status={employee.employmentStatus} /></div>
                        </div>
                    ))}
                </div>
            )}

            <Pagination page={page} pages={pagination.pages} total={pagination.total} limit={pagination.limit || 9} onPageChange={setPage} />

            <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Employee" : "Add Employee"} wide>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[{ name: "firstName", label: "First Name", required: true }, { name: "lastName", label: "Last Name", required: true }, { name: "email", label: "Email", type: "email", required: true }, ...(!editing ? [{ name: "password", label: "Password", type: "password", required: true }] : []), { name: "phone", label: "Phone" }, { name: "position", label: "Position", required: true }].map((field) => (
                        <div key={field.name}><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">{field.label}</label><input type={field.type || "text"} name={field.name} value={form[field.name]} onChange={handleChange} required={field.required} disabled={field.name === "email" && Boolean(editing)} className="dark:bg-slate-900 dark:border-slate-700 dark:text-white" /></div>
                    ))}
                    <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Department</label><select name="department" value={form.department} onChange={handleChange} required className="dark:bg-slate-900 dark:border-slate-700 dark:text-white"><option value="">Select...</option>{departments.map((department) => <option key={department._id} value={department.name}>{department.name}</option>)}</select></div>
                    {editing && <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Status</label><select name="employmentStatus" value={form.employmentStatus} onChange={handleChange} className="dark:bg-slate-900 dark:border-slate-700 dark:text-white"><option value="ACTIVE">Active</option><option value="ON_LEAVE">On Leave</option><option value="TERMINATED">Terminated</option></select></div>}
                    {[{ name: "basicSalary", label: "Basic Salary" }, { name: "allowances", label: "Allowances" }, { name: "deductions", label: "Deductions" }].map((field) => <div key={field.name}><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">{field.label}</label><input type="number" name={field.name} value={form[field.name]} onChange={handleChange} className="dark:bg-slate-900 dark:border-slate-700 dark:text-white" /></div>)}
                    {error && <p className="sm:col-span-2 text-sm text-rose-600">{error}</p>}
                    <div className="sm:col-span-2 flex justify-end gap-3 pt-2"><button type="button" onClick={() => setModalOpen(false)} className="btn-secondary dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200">Cancel</button><button type="submit" className="btn-primary">{editing ? "Save Changes" : "Create Employee"}</button></div>
                </form>
            </Modal>
        </div>
    );
};

export default Employees;
