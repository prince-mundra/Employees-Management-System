import { useEffect, useState } from "react";
import { CalendarCheck, FileText, Wallet } from "lucide-react";
import api from "../../api/axios.js";
import StatCard from "../../components/StatCard.jsx";
import Loader from "../../components/Loader.jsx";

const EmployeeDashboard = () => {
    const [data, setData] = useState(null);

    useEffect(() => {
        api.get("/dashboard/employee").then((res) => setData(res.data));
    }, []);

    if (!data) return <Loader />;

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <p className="section-label mb-2">Employee Portal</p>
                <h1 className="page-title">Welcome back, {data.employee?.firstName}</h1>
                <p className="page-subtitle">{data.employee?.position} · {data.employee?.department}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard label="Attendance This Month" value={data.currentMonthAttendance} icon={CalendarCheck} accent="indigo" />
                <StatCard label="Pending Leaves" value={data.pendingLeaves} icon={FileText} accent="amber" />
                <StatCard label="Latest Net Salary" value={data.latestPayslip ? `$${data.latestPayslip.netSalary}` : "—"} icon={Wallet} accent="emerald" />
            </div>
        </div>
    );
};

export default EmployeeDashboard;
