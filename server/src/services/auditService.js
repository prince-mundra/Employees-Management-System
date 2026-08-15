import AuditLog from "../models/AuditLog.js";

class AuditService {
    async record({ actor = null, action, entityType, entityId = null, description, metadata = {}, ipAddress = "" }) {
        try {
            return await AuditLog.create({ actor, action, entityType, entityId, description, metadata, ipAddress });
        } catch (error) {
            // Audit failures should not block primary EMS workflows.
            console.error("[AuditService] Failed to record audit event:", error.message);
            return null;
        }
    }
}

export default new AuditService();
