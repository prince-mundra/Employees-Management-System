import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import api from "../../api/axios.js";
import Modal from "../../components/Modal.jsx";
import Loader from "../../components/Loader.jsx";
import Badge from "../../components/Badge.jsx";

const emptyForm = { type: "ANNUAL", startDate: "", endDate: "", reason: "" };

const EmployeeLeaveRequests = () => {
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [error, setError] = useState("");

    const load = async () => {
        setLoading(true);
        const res = await api.get("/leaves/me");
        setLeaves(res.data);
        setLoading(false);
    };

    useEffect(() => {
        load();
    }, []);

    const openCreate = () => {
        setForm(emptyForm);
        setError("");
        setModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        try {
            await api.post("/leaves", form);
            setModalOpen(false);
            load();
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong");
        }
    };

    if (loading) return <Loader />;

    return (
        <div className="animate-fade-in">
            <div className="page-header flex items-center justify-between">
                <div>
                    <h1 className="page-title">Leave Management</h1>
                    <p className="page-subtitle">Apply for and track your leave applications</p>
                </div>
                <button onClick={openCreate} className="btn-primary flex items-center gap-2">
                    <Plus size={16} /> Apply for Leave
                </button>
            </div>

            <div className="card overflow-x-auto border-2 border-indigo-500">
                <table className="table-modern">
                    <thead>
                        <tr>
                            <th>Type</th>
                            <th>Dates</th>
                            <th>Reason</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {leaves.map((l) => (
                            <tr key={l._id}>
                                <td className="font-medium text-slate-700">{l.type}</td>
                                <td className="text-slate-600">
                                    {new Date(l.startDate).toLocaleDateString()} — {new Date(l.endDate).toLocaleDateString()}
                                </td>
                                <td className="text-slate-600">{l.reason}</td>
                                <td>
                                    <Badge status={l.status} />
                                </td>
                            </tr>
                        ))}
                        {leaves.length === 0 && (
                            <tr>
                                <td colSpan={4} className="text-center text-slate-400 py-10">
                                    No leave requests yet
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Apply for Leave">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Type</label>
                        <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                            <option value="ANNUAL">Annual</option>
                            <option value="CASUAL">Casual</option>
                            <option value="SICK">Sick</option>
                            <option value="UNPAID">Unpaid</option>
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Start Date</label>
                            <input
                                type="date"
                                value={form.startDate}
                                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">End Date</label>
                            <input
                                type="date"
                                value={form.endDate}
                                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                                required
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Reason</label>
                        <textarea rows={3} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} required />
                    </div>
                    {error && <p className="text-sm text-rose-600">{error}</p>}
                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary">
                            Submit
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default EmployeeLeaveRequests;
