import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import api from "../../api/axios.js";
import Loader from "../../components/Loader.jsx";

const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];

const Payslips = () => {
    const [payslips, setPayslips] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get("/payslips/me").then((res) => {
            setPayslips(res.data);
            setLoading(false);
        });
    }, []);

    if (loading) return <Loader />;

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <h1 className="page-title">Payslips</h1>
                <p className="page-subtitle">Your payslip history</p>
            </div>

            <div className="card overflow-x-auto">
                <table className="table-modern">
                    <thead>
                        <tr>
                            <th>Period</th>
                            <th>Basic Salary</th>
                            <th>Net Salary</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {payslips.map((p) => (
                            <tr key={p._id}>
                                <td className="font-medium text-slate-900">
                                    {months[p.month - 1]} {p.year}
                                </td>
                                <td className="text-slate-600">${p.basicSalary}</td>
                                <td className="font-semibold text-slate-900">${p.netSalary}</td>
                                <td>
                                    <button className="flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 font-medium text-sm">
                                        <Download size={16} />
                                        Download
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {payslips.length === 0 && (
                            <tr>
                                <td colSpan={4} className="text-center text-slate-400 py-10">
                                    No payslips yet
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Payslips;
