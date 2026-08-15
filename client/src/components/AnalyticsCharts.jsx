import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

const palette = ["#4f46e5", "#0ea5e9", "#10b981", "#f59e0b", "#f43f5e", "#8b5cf6"];

const ChartCard = ({ title, subtitle, children }) => (
    <section className="card p-5 dark:bg-slate-900 dark:border-slate-800">
        <div className="mb-5">
            <h3 className="font-semibold text-slate-900 dark:text-white">{title}</h3>
            {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{subtitle}</p>}
        </div>
        <div className="h-72">{children}</div>
    </section>
);

const tooltipStyle = { borderRadius: 10, border: "1px solid #e2e8f0", fontSize: 12 };

export const EmployeeGrowthChart = ({ data }) => (
    <ChartCard title="Employee Growth" subtitle="Total active employee base over the past six months">
        <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 8, left: -20, bottom: 0 }}>
                <defs><linearGradient id="employeeArea" x1="0" x2="0" y1="0" y2="1"><stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3} /><stop offset="95%" stopColor="#4f46e5" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="employees" stroke="#4f46e5" strokeWidth={2.5} fill="url(#employeeArea)" />
            </AreaChart>
        </ResponsiveContainer>
    </ChartCard>
);

export const AttendanceTrendChart = ({ data }) => (
    <ChartCard title="Attendance Trend" subtitle="Recorded check-ins by month">
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 5, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="records" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
            </BarChart>
        </ResponsiveContainer>
    </ChartCard>
);

export const LeaveStatisticsChart = ({ data }) => (
    <ChartCard title="Leave Statistics" subtitle="Distribution of submitted leave requests">
        <ResponsiveContainer width="100%" height="100%">
            <PieChart>
                <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="47%" outerRadius={88} innerRadius={52} paddingAngle={3}>
                    {data.map((entry, index) => <Cell key={`${entry.name}-${index}`} fill={palette[index % palette.length]} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
        </ResponsiveContainer>
    </ChartCard>
);

export const DepartmentDistributionChart = ({ data }) => (
    <ChartCard title="Department Distribution" subtitle="Employees grouped by department">
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ top: 5, right: 16, left: 24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={85} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="value" fill="#10b981" radius={[0, 6, 6, 0]} />
            </BarChart>
        </ResponsiveContainer>
    </ChartCard>
);

export const PayrollExpenseChart = ({ data }) => (
    <ChartCard title="Payroll Expenses" subtitle="Net payroll cost by month">
        <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 8, left: -20, bottom: 0 }}>
                <defs><linearGradient id="payrollArea" x1="0" x2="0" y1="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.3} /><stop offset="95%" stopColor="#10b981" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} formatter={(value) => [`$${Number(value).toLocaleString()}`, "Net payroll"]} />
                <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={2.5} fill="url(#payrollArea)" />
            </AreaChart>
        </ResponsiveContainer>
    </ChartCard>
);

export const AttendancePercentageChart = ({ data }) => (
    <ChartCard title="Monthly Attendance Percentage" subtitle="Present records as a proportion of expected working days">
        <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(value) => `${value}%`} />
                <Tooltip contentStyle={tooltipStyle} formatter={(value) => [`${value}%`, "Attendance"]} />
                <Line type="monotone" dataKey="percentage" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
        </ResponsiveContainer>
    </ChartCard>
);
