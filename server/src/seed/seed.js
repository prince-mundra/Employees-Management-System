import "dotenv/config";
import { connectDB } from "../config/db.js";
import mongoose from "mongoose";
import User from "../models/User.js";
import Employee from "../models/Employee.js";
import Department from "../models/Department.js";
import Attendance from "../models/Attendance.js";
import Leave from "../models/Leave.js";
import Payslip from "../models/Payslip.js";

const DEPARTMENTS = [
    "Engineering",
    "Human Resources",
    "Marketing",
    "Sales",
    "Finance",
    "Operations",
    "IT Support",
    "Customer Success",
    "Product Management",
    "Design",
];

const sampleEmployees = [
    {
        email: "david@example.com",
        password: "Employee@123",
        firstName: "David",
        lastName: "Michael",
        phone: "9000000001",
        department: "IT Support",
        position: "Associate Business Support",
        basicSalary: 1000,
        allowances: 100,
        deductions: 9.98,
    },
    {
        email: "alex@example.com",
        password: "Employee@123",
        firstName: "Alex",
        lastName: "Matthew",
        phone: "9000000001",
        department: "Engineering",
        position: "Software Developer",
        basicSalary: 2000,
        allowances: 100,
        deductions: 20,
    },
    {
        email: "johndoe@example.com",
        password: "Employee@123",
        firstName: "John",
        lastName: "Doe",
        phone: "9000000001",
        department: "Engineering",
        position: "Senior Software Developer",
        basicSalary: 40000,
        allowances: 10000,
        deductions: 2000,
        bio: "Hi, I am dev a full stack web developer",
    },
];

const run = async () => {
    await connectDB();
    console.log("Seeding database...");

    // Departments
    for (const name of DEPARTMENTS) {
        await Department.updateOne({ name }, { $setOnInsert: { name } }, { upsert: true });
    }
    console.log(`Departments ensured: ${DEPARTMENTS.length}`);

    // Admin
    const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@ems.local").toLowerCase();
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
        admin = await User.create({
            email: adminEmail,
            password: process.env.SEED_ADMIN_PASSWORD || "Admin@123",
            role: "ADMIN",
        });
        console.log(`Admin created: ${adminEmail}`);
    } else {
        console.log(`Admin already exists: ${adminEmail}`);
    }

    // Employees + Users
    const employeeDocs = [];
    for (const emp of sampleEmployees) {
        let user = await User.findOne({ email: emp.email });
        if (!user) {
            user = await User.create({ email: emp.email, password: emp.password, role: "EMPLOYEE" });
        }
        let employee = await Employee.findOne({ userId: user._id });
        if (!employee) {
            employee = await Employee.create({
                userId: user._id,
                email: emp.email,
                firstName: emp.firstName,
                lastName: emp.lastName,
                phone: emp.phone,
                department: emp.department,
                position: emp.position,
                basicSalary: emp.basicSalary,
                allowances: emp.allowances,
                deductions: emp.deductions,
                bio: emp.bio || "",
                joinDate: new Date("2000-01-20"),
            });
        }
        employeeDocs.push(employee);
    }
    console.log(`Employees ensured: ${employeeDocs.length}`);

    // Sample attendance for John Doe (index 2)
    const john = employeeDocs[2];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    await Attendance.updateOne(
        { employeeId: john._id, date: today },
        {
            $setOnInsert: {
                employeeId: john._id,
                date: today,
                checkIn: new Date(),
                checkOut: null,
                status: "PRESENT",
            },
        },
        { upsert: true }
    );

    await Attendance.updateOne(
        { employeeId: john._id, date: yesterday },
        {
            $setOnInsert: {
                employeeId: john._id,
                date: yesterday,
                checkIn: new Date(yesterday.getTime() + 10 * 60 * 60 * 1000),
                checkOut: new Date(yesterday.getTime() + 18 * 60 * 60 * 1000),
                status: "PRESENT",
                workingHours: 8,
                dayType: "Full Day",
            },
        },
        { upsert: true }
    );
    console.log("Sample attendance ensured");

    // Sample leaves
    const [david, alex, john2] = employeeDocs;
    const leaveSeed = [
        { employeeId: alex._id, type: "ANNUAL", startDate: "2026-03-27", endDate: "2026-03-29", reason: "Out for a trip", status: "APPROVED" },
        { employeeId: alex._id, type: "CASUAL", startDate: "2026-03-23", endDate: "2026-03-24", reason: "Going For Vacations", status: "REJECTED" },
        { employeeId: john._id, type: "CASUAL", startDate: "2026-03-27", endDate: "2026-03-28", reason: "Going to visit a temple", status: "PENDING" },
        { employeeId: david._id, type: "SICK", startDate: "2026-03-15", endDate: "2026-03-16", reason: "I had a fracture on leg", status: "APPROVED" },
    ];
    for (const l of leaveSeed) {
        await Leave.updateOne(
            { employeeId: l.employeeId, startDate: new Date(l.startDate), endDate: new Date(l.endDate) },
            { $setOnInsert: l },
            { upsert: true }
        );
    }
    console.log("Sample leaves ensured");

    // Sample payslips
    const payslipSeed = [
        { employeeId: john._id, month: 2, year: 2026, basicSalary: 2000, allowances: 200, deductions: 20, netSalary: 2180 },
        { employeeId: alex._id, month: 2, year: 2026, basicSalary: 2000, allowances: 200, deductions: 20, netSalary: 2180 },
        { employeeId: david._id, month: 2, year: 2026, basicSalary: 1000, allowances: 100, deductions: 10, netSalary: 1090 },
        { employeeId: john._id, month: 1, year: 2026, basicSalary: 1000, allowances: 200, deductions: 20, netSalary: 1180 },
        { employeeId: alex._id, month: 1, year: 2026, basicSalary: 2000, allowances: 100, deductions: 10, netSalary: 2090 },
        { employeeId: david._id, month: 1, year: 2026, basicSalary: 2000, allowances: 100, deductions: 10, netSalary: 2090 },
    ];
    for (const p of payslipSeed) {
        await Payslip.updateOne(
            { employeeId: p.employeeId, month: p.month, year: p.year },
            { $setOnInsert: p },
            { upsert: true }
        );
    }
    console.log("Sample payslips ensured");

    console.log("\nSeed complete.");
    console.log(`Admin login -> ${adminEmail} / ${process.env.SEED_ADMIN_PASSWORD || "Admin@123"}`);
    console.log("Employee logins -> david@example.com / alex@example.com / johndoe@example.com (password: Employee@123)");

    await mongoose.disconnect();
    process.exit(0);
};

run().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
});
