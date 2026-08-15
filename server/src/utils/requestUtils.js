export const clampPagination = (pageValue, limitValue, maxLimit = 100) => {
    const page = Math.max(1, Number.parseInt(pageValue, 10) || 1);
    const limit = Math.min(maxLimit, Math.max(1, Number.parseInt(limitValue, 10) || 10));
    return { page, limit, skip: (page - 1) * limit };
};

export const sanitizeText = (value, maxLength = 1000) => {
    if (typeof value !== "string") return "";
    return value.replace(/[<>]/g, "").trim().slice(0, maxLength);
};

export const escapeRegex = (value = "") => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const isValidObjectId = (value) => /^[a-f\d]{24}$/i.test(String(value || ""));
