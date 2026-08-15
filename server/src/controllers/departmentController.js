import Department from "../models/Department.js";
import Employee from "../models/Employee.js";

export const getDepartments = async (req, res, next) => {
    try {
        const departments = await Department.find().sort({ name: 1 });
        const counts = await Employee.aggregate([
            { $match: { isDeleted: false } },
            { $group: { _id: "$department", count: { $sum: 1 } } },
        ]);
        const countMap = Object.fromEntries(counts.map((c) => [c._id, c.count]));
        res.json(
            departments.map((d) => ({
                ...d.toObject(),
                employeeCount: countMap[d.name] || 0,
            }))
        );
    } catch (err) {
        next(err);
    }
};

export const createDepartment = async (req, res, next) => {
    try {
        const { name, description } = req.body;
        if (!name) return res.status(400).json({ message: "Department name is required" });
        const existing = await Department.findOne({ name });
        if (existing) return res.status(409).json({ message: "Department already exists" });
        const department = await Department.create({ name, description });
        res.status(201).json(department);
    } catch (err) {
        next(err);
    }
};

export const updateDepartment = async (req, res, next) => {
    try {
        const department = await Department.findById(req.params.id);
        if (!department) return res.status(404).json({ message: "Department not found" });
        const { name, description } = req.body;
        if (name !== undefined) department.name = name;
        if (description !== undefined) department.description = description;
        await department.save();
        res.json(department);
    } catch (err) {
        next(err);
    }
};

export const deleteDepartment = async (req, res, next) => {
    try {
        const department = await Department.findById(req.params.id);
        if (!department) return res.status(404).json({ message: "Department not found" });
        const inUse = await Employee.countDocuments({ department: department.name, isDeleted: false });
        if (inUse > 0) {
            return res.status(400).json({ message: `Cannot delete: ${inUse} employee(s) still assigned` });
        }
        await department.deleteOne();
        res.json({ message: "Department removed" });
    } catch (err) {
        next(err);
    }
};
