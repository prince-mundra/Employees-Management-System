import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const raw = localStorage.getItem("ems_user");
        return raw ? JSON.parse(raw) : null;
    });
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("ems_token");
        if (!token) {
            setLoading(false);
            return;
        }
        api
            .get("/auth/me")
            .then((res) => {
                setUser(res.data.user);
                setEmployee(res.data.employee);
                localStorage.setItem("ems_user", JSON.stringify(res.data.user));
            })
            .catch(() => {
                localStorage.removeItem("ems_token");
                localStorage.removeItem("ems_user");
                setUser(null);
            })
            .finally(() => setLoading(false));
    }, []);

    const login = async (email, password) => {
        const res = await api.post("/auth/login", { email, password });
        localStorage.setItem("ems_token", res.data.token);
        localStorage.setItem("ems_user", JSON.stringify(res.data.user));
        setUser(res.data.user);
        return res.data.user;
    };

    const logout = () => {
        localStorage.removeItem("ems_token");
        localStorage.removeItem("ems_user");
        setUser(null);
        setEmployee(null);
    };

    return (
        <AuthContext.Provider value={{ user, employee, loading, login, logout }}>{children}</AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
