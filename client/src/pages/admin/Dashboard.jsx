import { useEffect, useState } from "react";
import { Building2, CalendarCheck, FileText, Users, Wallet } from "lucide-react";
import api from "../../api/axios.js";
import StatCard from "../../components/StatCard.jsx";
import DashboardSkeleton from "../../components/Skeleton.jsx";
import {
    AttendancePercentageChart,
    AttendanceTrendChart,
    DepartmentDistributionChart,
    EmployeeGrowthChart,
    LeaveStatisticsChart,
    PayrollExpenseChart,
} from "../../components/AnalyticsCharts.jsx";

const AdminDashboard = () => {
    const [data, setData] = useState(null);
    const [analytics, setAnalytics] = useState(null);

    useEffect(() => {
        Promise.all([api.get("/dashboard/admin"), api.get("/dashboard/admin/analytics")])
            .then(([dashboardResponse, analyticsResponse]) => {
                setData(dashboardResponse.data);
                setAnalytics(analyticsResponse.data);
            })
            .catch((error) => console.error("Unable to load admin dashboard", error));
    }, []);

    if (!data || !analytics) return <DashboardSkeleton cards={5} />;

    return (
        <div className="animate-fade-in space-y-7">
            <div className="page-header">
                <h1 className="page-title">Dashboard</h1>
                <p className="page-subtitle">A live overview of your workforce, payroll, and operations.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
                <StatCard label="Total Employees" value={data.totalEmployees} icon={Users} accent="indigo" />
                <StatCard label="Departments" value={data.totalDepartments} icon={Building2} accent="emerald" />
                <StatCard label="Today's Attendance" value={data.todayAttendance} icon={CalendarCheck} accent="amber" />
                <StatCard label="Pending Leaves" value={data.pendingLeaves} icon={FileText} accent="rose" />
                <StatCard label="Payroll This Month" value={`$${Number(data.payrollThisMonth || 0).toLocaleString()}`} icon={Wallet} accent="indigo" />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <EmployeeGrowthChart data={analytics.employeeGrowth} />
                <AttendanceTrendChart data={analytics.attendanceTrend} />
                <LeaveStatisticsChart data={analytics.leaveStatistics} />
                <DepartmentDistributionChart data={analytics.departmentDistribution} />
                <PayrollExpenseChart data={analytics.payrollExpenses} />
                <AttendancePercentageChart data={analytics.monthlyAttendancePercentage} />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <section className="card p-5 dark:bg-slate-900 dark:border-slate-800">
                    <div className="flex items-center justify-between mb-5 pb-4 border-b border-[#edf0f4] dark:border-slate-800">
                        <div>
                            <h2 className="text-[16px] font-semibold text-slate-900 dark:text-white">Recent Activities</h2>
                            <p className="mt-1 text-[12px] text-slate-400">Latest system events</p>
                        </div>
                    </div>
                    <div className="space-y-4">
                        {data.recentActivities.length === 0 ? (
                            <p className="text-sm text-slate-500">No recorded activity yet.</p>
                        ) : data.recentActivities.map((activity) => (
                            <div key={activity._id} className="flex gap-3.5">
                                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#5b3df5]" />
                                <div className="min-w-0">
                                    <p className="text-[13px] font-medium text-slate-700 dark:text-slate-200">{activity.description}</p>
                                    <p className="text-[11px] text-slate-400 mt-1">{new Date(activity.createdAt).toLocaleString()}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="card p-5 dark:bg-slate-900 dark:border-slate-800">
                    <div className="flex items-center justify-between mb-5 pb-4 border-b border-[#edf0f4] dark:border-slate-800">
                        <div>
                            <h2 className="text-[16px] font-semibold text-slate-900 dark:text-white">Latest Employees</h2>
                            <p className="mt-1 text-[12px] text-slate-400">Newest team members</p>
                        </div>
                    </div>
                    <div className="space-y-4">
                        {data.latestEmployees.length === 0 ? (
                            <p className="text-sm text-slate-500">No employees have been added yet.</p>
                        ) : data.latestEmployees.map((employee) => (
                            <div key={employee._id} className="flex items-center gap-3.5">
                                <div className="w-9 h-9 rounded-full bg-violet-50 text-[#5b3df5] dark:bg-violet-950 dark:text-violet-300 flex items-center justify-center text-[12px] font-semibold">
                                    {employee.firstName?.[0]}{employee.lastName?.[0]}
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[13px] font-medium text-slate-700 dark:text-slate-200">{employee.firstName} {employee.lastName}</p>
                                    <p className="text-[11px] text-slate-400 truncate mt-0.5">{employee.position} · {employee.department}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
};

export default AdminDashboard;
