import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import DashboardLayout from "./components/DashboardLayout.jsx";
import Loader from "./components/Loader.jsx";

const Landing = lazy(() => import("./pages/Landing.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const AdminDashboard = lazy(() => import("./pages/admin/Dashboard.jsx"));
const AdminEmployees = lazy(() => import("./pages/admin/Employees.jsx"));
const AdminDepartments = lazy(() => import("./pages/admin/Departments.jsx"));
const AdminAttendance = lazy(() => import("./pages/admin/Attendance.jsx"));
const AdminLeaveRequests = lazy(() => import("./pages/admin/LeaveRequests.jsx"));
const AdminPayroll = lazy(() => import("./pages/admin/Payroll.jsx"));
const AdminSettings = lazy(() => import("./pages/admin/Settings.jsx"));
const AdminNotifications = lazy(() => import("./pages/admin/Notifications.jsx"));
const EmployeeDashboard = lazy(() => import("./pages/employee/Dashboard.jsx"));
const EmployeeAttendance = lazy(() => import("./pages/employee/Attendance.jsx"));
const EmployeeLeaveRequests = lazy(() => import("./pages/employee/LeaveRequests.jsx"));
const EmployeePayslips = lazy(() => import("./pages/employee/Payslips.jsx"));
const EmployeeProfile = lazy(() => import("./pages/employee/Profile.jsx"));
const EmployeeSettings = lazy(() => import("./pages/employee/Settings.jsx"));

const HomeRedirect = () => {
    const { user, loading } = useAuth();
    if (loading) return <Loader />;
    if (!user) return <Landing />;
    return <Navigate to={user.role === "ADMIN" ? "/admin" : "/employee"} replace />;
};

function App() {
    return (
        <Suspense fallback={<Loader />}>
            <Routes>
                <Route path="/" element={<HomeRedirect />} />
                <Route path="/login" element={<Login />} />

                <Route element={<ProtectedRoute role="ADMIN" />}>
                    <Route element={<DashboardLayout />}>
                        <Route path="/admin" element={<AdminDashboard />} />
                        <Route path="/admin/employees" element={<AdminEmployees />} />
                        <Route path="/admin/departments" element={<AdminDepartments />} />
                        <Route path="/admin/attendance" element={<AdminAttendance />} />
                        <Route path="/admin/leaves" element={<AdminLeaveRequests />} />
                        <Route path="/admin/payroll" element={<AdminPayroll />} />
                        <Route path="/admin/settings" element={<AdminSettings />} />
                        <Route path="/admin/notifications" element={<AdminNotifications />} />
                    </Route>
                </Route>

                <Route element={<ProtectedRoute role="EMPLOYEE" />}>
                    <Route element={<DashboardLayout />}>
                        <Route path="/employee" element={<EmployeeDashboard />} />
                        <Route path="/employee/attendance" element={<EmployeeAttendance />} />
                        <Route path="/employee/leaves" element={<EmployeeLeaveRequests />} />
                        <Route path="/employee/payslips" element={<EmployeePayslips />} />
                        <Route path="/employee/profile" element={<EmployeeProfile />} />
                        <Route path="/employee/settings" element={<EmployeeSettings />} />
                    </Route>
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Suspense>
    );
}

export default App;
