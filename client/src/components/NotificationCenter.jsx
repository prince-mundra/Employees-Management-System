import { useEffect, useRef, useState } from "react";
import { Bell, CheckCheck, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios.js";

const NotificationCenter = () => {
    const [open, setOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const containerRef = useRef(null);
    const navigate = useNavigate();

    const loadNotifications = async () => {
        setLoading(true);
        try {
            const response = await api.get("/notifications", { params: { page: 1, limit: 8 } });
            setNotifications(response.data.notifications || []);
            setUnreadCount(response.data.unreadCount || 0);
        } catch (error) {
            console.error("Unable to load notifications", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadNotifications();
        const interval = window.setInterval(loadNotifications, 60000);
        const closeOnOutsideClick = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) setOpen(false);
        };
        document.addEventListener("mousedown", closeOnOutsideClick);
        return () => {
            window.clearInterval(interval);
            document.removeEventListener("mousedown", closeOnOutsideClick);
        };
    }, []);

    const handleOpen = () => {
        setOpen((currentOpen) => !currentOpen);
        if (!open) loadNotifications();
    };

    const markAllRead = async () => {
        try {
            await api.put("/notifications/read-all");
            setNotifications((items) => items.map((item) => ({ ...item, isRead: true })));
            setUnreadCount(0);
        } catch (error) {
            console.error("Unable to mark notifications as read", error);
        }
    };

    const handleNotificationClick = async (notification) => {
        try {
            if (!notification.isRead) {
                await api.put(`/notifications/${notification._id}/read`);
                setNotifications((items) => items.map((item) => item._id === notification._id ? { ...item, isRead: true } : item));
                setUnreadCount((count) => Math.max(0, count - 1));
            }
            if (notification.link) navigate(notification.link);
            setOpen(false);
        } catch (error) {
            console.error("Unable to update notification", error);
        }
    };

    const removeNotification = async (event, id) => {
        event.stopPropagation();
        try {
            const deleted = notifications.find((item) => item._id === id);
            await api.delete(`/notifications/${id}`);
            setNotifications((items) => items.filter((item) => item._id !== id));
            if (deleted && !deleted.isRead) setUnreadCount((count) => Math.max(0, count - 1));
        } catch (error) {
            console.error("Unable to delete notification", error);
        }
    };

    return (
        <div ref={containerRef} className="relative">
            <button
                onClick={handleOpen}
                className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-indigo-300 transition-colors"
                aria-label="Open notifications"
            >
                <Bell size={20} />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                        {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 mt-3 w-[22rem] rounded-xl bg-white border border-slate-200 shadow-xl z-50 overflow-hidden dark:bg-slate-900 dark:border-slate-700">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                        <div>
                            <p className="font-semibold text-slate-900 dark:text-white">Notifications</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{unreadCount} unread</p>
                        </div>
                        {unreadCount > 0 && (
                            <button onClick={markAllRead} className="text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-300 flex items-center gap-1">
                                <CheckCheck size={14} /> Mark all read
                            </button>
                        )}
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                        {loading ? (
                            <p className="px-4 py-8 text-center text-sm text-slate-500">Loading notifications...</p>
                        ) : notifications.length === 0 ? (
                            <p className="px-4 py-8 text-center text-sm text-slate-500">You are all caught up.</p>
                        ) : (
                            notifications.map((notification) => (
                                <button
                                    key={notification._id}
                                    onClick={() => handleNotificationClick(notification)}
                                    className={`w-full flex gap-3 text-left px-4 py-3 border-b border-slate-100 last:border-0 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors ${
                                        notification.isRead ? "" : "bg-indigo-50/60 dark:bg-indigo-950/30"
                                    }`}
                                >
                                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${notification.isRead ? "bg-transparent" : "bg-indigo-600"}`} />
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">{notification.title}</span>
                                        <span className="block text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{notification.message}</span>
                                        <span className="block text-[11px] text-slate-400 mt-1">{new Date(notification.createdAt).toLocaleString()}</span>
                                    </span>
                                    <span onClick={(event) => removeNotification(event, notification._id)} className="p-1 text-slate-400 hover:text-rose-600" role="button" tabIndex={0}>
                                        <Trash2 size={14} />
                                    </span>
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationCenter;
