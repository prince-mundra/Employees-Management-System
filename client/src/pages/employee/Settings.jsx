import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import api from "../../api/axios.js";

const EmployeeSettings = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState("account");
    const [accountForm, setAccountForm] = useState({ email: "", name: "" });
    const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            setAccountForm({ email: user.email || "", name: user.name || "" });
        }
    }, [user]);

    const handleAccountUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");
        try {
            await api.put("/settings/account", accountForm);
            setMessage("Account updated successfully");
        } catch (err) {
            setMessage(err.response?.data?.message || "Update failed");
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setMessage("Passwords do not match");
            setLoading(false);
            return;
        }

        try {
            await api.put("/settings/password", {
                currentPassword: passwordForm.currentPassword,
                newPassword: passwordForm.newPassword,
            });
            setMessage("Password changed successfully");
            setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
        } catch (err) {
            setMessage(err.response?.data?.message || "Password change failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate-fade-in max-w-4xl">
            <div className="page-header">
                <h1 className="page-title">Settings</h1>
                <p className="page-subtitle">Manage your account and preferences</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 mb-6 border-b border-slate-200">
                <button
                    onClick={() => setActiveTab("account")}
                    className={`px-4 py-3 font-medium border-b-2 transition-all ${
                        activeTab === "account"
                            ? "border-indigo-600 text-indigo-600"
                            : "border-transparent text-slate-600 hover:text-slate-900"
                    }`}
                >
                    Account
                </button>
                <button
                    onClick={() => setActiveTab("security")}
                    className={`px-4 py-3 font-medium border-b-2 transition-all ${
                        activeTab === "security"
                            ? "border-indigo-600 text-indigo-600"
                            : "border-transparent text-slate-600 hover:text-slate-900"
                    }`}
                >
                    Security
                </button>
            </div>

            {/* Account Tab */}
            {activeTab === "account" && (
                <div className="card p-8">
                    <h2 className="text-xl font-semibold text-slate-900 mb-6">Account Information</h2>
                    <form onSubmit={handleAccountUpdate} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
                            <input
                                type="email"
                                value={accountForm.email}
                                onChange={(e) => setAccountForm({ ...accountForm, email: e.target.value })}
                                disabled
                                className="bg-slate-100 text-slate-600 cursor-not-allowed"
                            />
                            <p className="text-xs text-slate-500 mt-1">Email cannot be changed</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Display Name</label>
                            <input
                                type="text"
                                value={accountForm.name}
                                onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })}
                                placeholder="Your name"
                            />
                        </div>

                        {message && (
                            <div
                                className={`p-4 rounded-md ${
                                    message.includes("successfully")
                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                        : "bg-rose-50 text-rose-700 border border-rose-200"
                                }`}
                            >
                                <p className="text-sm font-medium">{message}</p>
                            </div>
                        )}

                        <div className="flex justify-end gap-3 pt-4">
                            <button type="submit" disabled={loading} className="btn-primary">
                                {loading ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Security Tab */}
            {activeTab === "security" && (
                <div className="card p-8">
                    <h2 className="text-xl font-semibold text-slate-900 mb-6">Change Password</h2>
                    <form onSubmit={handlePasswordChange} className="space-y-6 max-w-md">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Current Password</label>
                            <input
                                type="password"
                                value={passwordForm.currentPassword}
                                onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">New Password</label>
                            <input
                                type="password"
                                value={passwordForm.newPassword}
                                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Confirm New Password</label>
                            <input
                                type="password"
                                value={passwordForm.confirmPassword}
                                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        {message && (
                            <div
                                className={`p-4 rounded-md ${
                                    message.includes("successfully")
                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                        : "bg-rose-50 text-rose-700 border border-rose-200"
                                }`}
                            >
                                <p className="text-sm font-medium">{message}</p>
                            </div>
                        )}

                        <div className="flex justify-end gap-3 pt-4">
                            <button type="submit" disabled={loading} className="btn-primary">
                                {loading ? "Updating..." : "Update Password"}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default EmployeeSettings;
