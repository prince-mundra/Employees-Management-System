import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import api from "../../api/axios.js";
import Modal from "../../components/Modal.jsx";
import Loader from "../../components/Loader.jsx";

const Departments = () => {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({ name: "", description: "" });
    const [error, setError] = useState("");

    const load = async () => {
        setLoading(true);
        const res = await api.get("/departments");
        setDepartments(res.data);
        setLoading(false);
    };

    useEffect(() => {
        load();
    }, []);

    const openCreate = () => {
        setEditing(null);
        setForm({ name: "", description: "" });
        setError("");
        setModalOpen(true);
    };

    const openEdit = (dept) => {
        setEditing(dept);
        setForm({ name: dept.name, description: dept.description || "" });
        setError("");
        setModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        try {
            if (editing) {
                await api.put(`/departments/${editing._id}`, form);
            } else {
                await api.post("/departments", form);
            }
            setModalOpen(false);
            load();
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong");
        }
    };

    const handleDelete = async (dept) => {
        if (!confirm(`Delete "${dept.name}"?`)) return;
        try {
            await api.delete(`/departments/${dept._id}`);
            load();
        } catch (err) {
            alert(err.response?.data?.message || "Could not delete department");
        }
    };

    if (loading) return <Loader />;

    return (
        <div className="animate-fade-in">
            <div className="page-header flex items-center justify-between">
                <div>
                    <h1 className="page-title">Departments</h1>
                    <p className="page-subtitle">Manage your organization structure</p>
                </div>
                <button onClick={openCreate} className="btn-primary flex items-center gap-2">
                    <Plus size={16} /> Add Department
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {departments.map((d) => (
                    <div key={d._id} className="card card-hover p-6 flex flex-col border-l-4 border-l-indigo-600">
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <h3 className="text-lg font-semibold text-slate-900">{d.name}</h3>
                                <p className="text-sm text-slate-500 mt-1">{d.description || "No description"}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => openEdit(d)}
                                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-all"
                                >
                                    <Pencil size={16} />
                                </button>
                                <button
                                    onClick={() => handleDelete(d)}
                                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-all"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                        <div className="mt-auto pt-4 border-t border-slate-200">
                            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Employees</p>
                            <p className="text-2xl font-bold text-indigo-600 mt-1">{d.employeeCount || 0}</p>
                        </div>
                    </div>
                ))}
            </div>

            <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Department" : "Add Department"}>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Name</label>
                        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
                        <textarea
                            rows={3}
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                        />
                    </div>
                    {error && <p className="text-sm text-rose-600">{error}</p>}
                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary">
                            {editing ? "Save Changes" : "Create Department"}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Departments;
