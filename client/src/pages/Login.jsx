import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { toast } from "react-hot-toast";
import { useAuth } from "../context/AuthContext.jsx";

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const roleParam = searchParams.get("role");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSubmitting(true);
        try {
            const user = await login(email, password);
            toast.success(`Welcome back, ${user.role === "ADMIN" ? "Administrator" : "Employee"}`);
            navigate(user.role === "ADMIN" ? "/admin" : "/employee", { replace: true });
        } catch (err) {
            const message = err.response?.data?.message || "Login failed";
            setError(message);
            toast.error(message);
        } finally {
            setSubmitting(false);
        }
    };

    const portalName = roleParam === "admin" ? "Admin" : "Employee";

    return (
        <div className="min-h-screen bg-[#151a2f] px-4 flex items-center justify-center relative overflow-hidden">
            <div className="absolute -left-16 -top-16 w-80 h-80 rounded-full bg-[#5b3df5]/16 blur-[100px]" />
            <div className="relative w-full max-w-[384px]">
                <button onClick={() => navigate("/")} className="mb-5 inline-flex items-center gap-2 text-[13px] text-slate-400 hover:text-white transition-colors">
                    <ArrowLeft size={16} /> Back to Selection
                </button>
                <section className="rounded-[9px] border border-slate-200 bg-white px-8 py-9 shadow-[0_20px_50px_rgba(0,0,0,0.18)]">
                    <div className="text-center mb-8">
                        <div className="w-12 h-12 rounded-[9px] bg-[#5b3df5] flex items-center justify-center text-white font-bold text-lg mx-auto mb-4 shadow-[0_7px_16px_rgba(91,61,245,0.28)]">E</div>
                        <h1 className="text-[28px] leading-8 font-semibold tracking-[-0.035em] text-slate-900">{portalName} Login</h1>
                        <p className="mt-1.5 text-[13px] text-slate-500">Employee Management System</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4.5">
                        <div>
                            <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Email Address</label>
                            <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Password</label>
                            <input type="password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="••••••••" />
                        </div>
                        {error && <div className="rounded-lg border border-rose-100 bg-rose-50 px-3 py-2.5 text-[13px] text-rose-700">{error}</div>}
                        <button type="submit" disabled={submitting} className="btn-primary w-full mt-2 min-h-11 disabled:opacity-60 disabled:cursor-not-allowed">
                            {submitting ? "Signing in..." : "Sign in"}
                        </button>
                    </form>
                    <p className="mt-6 text-center text-[12px] leading-5 text-slate-400">Demo: {roleParam === "admin" ? "admin@example.com" : "employee@example.com"} / password123</p>
                </section>
            </div>
        </div>
    );
};

export default Login;
