import { NavLink, Outlet } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
    Building2,
    CalendarCheck,
    FileText,
    LayoutDashboard,
    LogOut,
    Mail,
    Moon,
    Settings,
    Sun,
    User,
    Users,
    Wallet,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import NotificationCenter from "./NotificationCenter.jsx";

const adminLinks = [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/admin/employees", label: "Employees", icon: Users },
    { to: "/admin/departments", label: "Departments", icon: Building2 },
    { to: "/admin/attendance", label: "Attendance", icon: CalendarCheck },
    { to: "/admin/leaves", label: "Leave Requests", icon: FileText },
    { to: "/admin/payroll", label: "Payroll", icon: Wallet },
    { to: "/admin/notifications", label: "Email Center", icon: Mail },
    { to: "/admin/settings", label: "Settings", icon: Settings },
];

const employeeLinks = [
    { to: "/employee", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/employee/attendance", label: "Attendance", icon: CalendarCheck },
    { to: "/employee/leaves", label: "Leave Requests", icon: FileText },
    { to: "/employee/payslips", label: "Payslips", icon: Wallet },
    { to: "/employee/profile", label: "Profile", icon: User },
    { to: "/employee/settings", label: "Settings", icon: Settings },
];

const DashboardLayout = () => {
    const { user, employee, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const links = user?.role === "ADMIN" ? adminLinks : employeeLinks;
    const displayName = employee ? `${employee.firstName} ${employee.lastName}` : user?.name || user?.email;
    const initials = displayName?.[0]?.toUpperCase() || "U";

    const handleLogout = () => {
        logout();
        toast.success("You have been signed out");
    };

    return (
        <div className="flex h-screen overflow-hidden bg-[#f7f8fc] dark:bg-slate-950">
            <aside className="hidden lg:flex w-[258px] shrink-0 flex-col bg-[#151a2f]">
                <div className="h-[74px] px-7 flex items-center border-b border-white/[0.07]">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-[9px] bg-[#5b3df5] flex items-center justify-center text-white font-bold text-base shadow-[0_6px_16px_rgba(91,61,245,0.3)]">E</div>
                        <div>
                            <p className="text-[15px] leading-5 font-semibold text-white">Employee MS</p>
                            <p className="text-[11px] leading-4 text-slate-400">Management System</p>
                        </div>
                    </div>
                </div>

                <div className="px-5 pt-7 pb-3">
                    <p className="section-label text-slate-500 px-3">Menu</p>
                </div>
                <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
                    {links.map(({ to, label, icon: Icon, end }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={end}
                            className={({ isActive }) =>
                                `group relative flex items-center gap-3 rounded-lg px-3.5 py-3 text-[13px] transition-colors duration-150 ${
                                    isActive
                                        ? "bg-[#5b3df5] text-white font-semibold shadow-[0_8px_18px_rgba(91,61,245,0.2)]"
                                        : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
                                }`
                            }
                        >
                            <Icon size={17} strokeWidth={2} />
                            <span>{label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="p-4 mt-auto">
                    <div className="rounded-xl bg-white/[0.055] border border-white/[0.065] px-3.5 py-3.5">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-[#5b3df5] flex items-center justify-center text-sm font-semibold text-white">{initials}</div>
                            <div className="min-w-0 flex-1">
                                <p className="text-[13px] font-medium text-white truncate">{displayName}</p>
                                <p className="text-[11px] text-slate-400 truncate">{user?.role === "ADMIN" ? "Administrator" : "Employee"}</p>
                            </div>
                            <button onClick={handleLogout} className="p-1.5 text-slate-400 hover:text-white transition-colors" aria-label="Log out">
                                <LogOut size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            </aside>

            <div className="min-w-0 flex-1 flex flex-col overflow-hidden">
                <header className="h-[74px] shrink-0 bg-white border-b border-[#e7eaf1] px-5 sm:px-7 lg:px-9 flex items-center justify-between dark:bg-slate-900 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="lg:hidden w-9 h-9 rounded-[9px] bg-[#5b3df5] flex items-center justify-center text-white font-bold">E</div>
                        <div>
                            <p className="text-[13px] font-medium text-slate-800 dark:text-slate-100">{user?.role === "ADMIN" ? "Admin Portal" : "Employee Portal"}</p>
                            <p className="hidden sm:block text-[11px] text-slate-400">Employee Management System</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 sm:gap-3">
                        <button onClick={toggleTheme} className="w-9 h-9 grid place-items-center rounded-lg text-slate-400 hover:bg-slate-50 hover:text-[#5b3df5] dark:text-slate-300 dark:hover:bg-slate-800" aria-label="Toggle color theme">
                            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
                        </button>
                        <NotificationCenter />
                        <div className="hidden sm:flex items-center gap-2.5 pl-2 border-l border-slate-100 dark:border-slate-800">
                            <div className="text-right">
                                <p className="text-[13px] font-medium text-slate-800 dark:text-slate-100 leading-4">{displayName}</p>
                                <p className="text-[11px] text-slate-400 leading-4">{user?.role === "ADMIN" ? "Administrator" : "Employee"}</p>
                            </div>
                            <div className="w-9 h-9 rounded-full bg-violet-50 text-[#5b3df5] flex items-center justify-center text-sm font-semibold dark:bg-violet-950 dark:text-violet-300">{initials}</div>
                        </div>
                    </div>
                </header>
                <main className="flex-1 overflow-y-auto px-5 py-6 sm:px-7 lg:px-9 lg:py-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
