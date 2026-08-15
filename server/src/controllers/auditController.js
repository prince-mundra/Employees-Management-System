import AuditLog from "../models/AuditLog.js";
import { clampPagination } from "../utils/requestUtils.js";

export const getAuditLogs = async (req, res, next) => {
    try {
        const { action } = req.query;
        const { page, limit, skip } = clampPagination(req.query.page, req.query.limit, 100);
        const query = action ? { action } : {};
        const [logs, total] = await Promise.all([
            AuditLog.find(query).populate("actor", "email name role").sort({ createdAt: -1 }).skip(skip).limit(limit),
            AuditLog.countDocuments(query),
        ]);
        res.json({ data: logs, total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) });
    } catch (err) {
        next(err);
    }
};
