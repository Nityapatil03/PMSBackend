require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./Models/user");
const Patient = require("./Models/patient");
const Doctor = require("./Models/Doctor");
const Appointment = require("./Models/Appointment");

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/patient_management");
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (err) {
        console.error(`Error connecting to MongoDB: ${err.message}`);
        process.exit(1);
    }
};

const users = [
    {
        name: "Admin User",
        email: "admin2@pms.com",
        password: "password123",
        role: "admin",
    },
    {
        name: "Sarah Receptionist",
        email: "receptionist@pms.com",
        password: "password123",
        role: "receptionist",
    },
    {
        name: "Dr. Alice Smith",
        email: "doctor@pms.com",
        password: "password123",
        role: "doctor",
    },
];

const sampleDoctors = [
    {
        name: "Dr. Alice Smith",
        specialization: "Cardiology",
        email: "doctor@pms.com",
        phone: "+1-555-0101",
        department: "Cardiology",
        AvailableDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
        Availablefrom: "09:00",
        AvailableTo: "17:00",
        status: "Active",
    },
    {
        name: "Dr. Rajesh Kothari",
        specialization: "General Medicine",
        email: "dr.rajesh@pms.com",
        phone: "+1-555-0102",
        department: "General Medicine",
        AvailableDays: ["Mon", "Wed", "Fri", "Sat"],
        Availablefrom: "10:00",
        AvailableTo: "18:00",
        status: "Active",
    },
];

const importData = async () => {
    try {
        await connectDB();

        // Seed users (Admin, Receptionist, Doctor)
        for (const u of users) {
            const exists = await User.findOne({ email: u.email });
            if (!exists) {
                await User.create(u);
                console.log(` Created user: ${u.email} (${u.role})`);
            } else {
                console.log(` User already exists: ${u.email}`);
            }
        }

        const admin = await User.findOne({ email: "admin@pms.com" });
        const receptionist = await User.findOne({ email: "receptionist@pms.com" });

        // Seed Doctors table
        for (const d of sampleDoctors) {
            const exists = await Doctor.findOne({ email: d.email });
            if (!exists) {
                await Doctor.create(d);
                console.log(` Created doctor: ${d.name} (${d.specialization})`);
            } else {
                console.log(` Doctor already exists: ${d.email}`);
            }
        }

        const samplePatients = [
            {
                firstName: "Robert",
                lastName: "Miller",
                DOB: new Date("1985-04-12"),
                gender: "Male",
                email: "robert.miller@example.com",
                phone: "+1-555-0199",
                address: "123 Oak Street, Springfield",
                bloodGroup: "O+",
                status: "Active",
                allergicReaction: "Penicillin",
                chronicCondition: "Hypertension",
                emergencyContact: {
                    name: "Laura Miller",
                    relationship: "Spouse",
                    contactNumber: "+1-555-0198",
                },
                registeredBy: admin ? admin._id : null,
                vitals: [
                    {
                        bloodPressure: "120/80",
                        heartRate: "72",
                        temperature: 98.6,
                        weight: 75,
                        notes: "Regular checkup, vitals normal",
                    },
                ],
            },
            {
                firstName: "Emily",
                lastName: "Davis",
                DOB: new Date("1992-09-24"),
                gender: "Female",
                email: "emily.davis@example.com",
                phone: "+1-555-0144",
                address: "456 Maple Avenue, Springfield",
                bloodGroup: "A+",
                status: "Active",
                allergicReaction: "None",
                chronicCondition: "Asthma",
                emergencyContact: {
                    name: "Mark Davis",
                    relationship: "Brother",
                    contactNumber: "+1-555-0145",
                },
                registeredBy: admin ? admin._id : null,
                vitals: [
                    {
                        bloodPressure: "115/75",
                        heartRate: "68",
                        temperature: 98.4,
                        weight: 60,
                        notes: "Asthma inhaler refill requested",
                    },
                ],
            },
            {
                firstName: "Aarav",
                lastName: "Sharma",
                DOB: new Date("1990-01-18"),
                gender: "Male",
                email: "aarav.sharma@example.com",
                phone: "+1-555-0166",
                address: "789 Pine Road, Springfield",
                bloodGroup: "B+",
                status: "Active",
                allergicReaction: "Dust",
                chronicCondition: "Diabetes Type 2",
                emergencyContact: {
                    name: "Priya Sharma",
                    relationship: "Spouse",
                    contactNumber: "+1-555-0167",
                },
                registeredBy: receptionist ? receptionist._id : null,
                vitals: [
                    {
                        bloodPressure: "125/82",
                        heartRate: "74",
                        temperature: 98.5,
                        weight: 78,
                        notes: "Routine blood sugar follow-up",
                    },
                ],
            },
            {
                firstName: "Sophia",
                lastName: "Patel",
                DOB: new Date("1978-11-05"),
                gender: "Female",
                email: "sophia.patel@example.com",
                phone: "+1-555-0177",
                address: "321 Cedar Lane, Springfield",
                bloodGroup: "AB+",
                status: "Discharged",
                allergicReaction: "Sulfa drugs",
                chronicCondition: "None",
                emergencyContact: {
                    name: "Rohan Patel",
                    relationship: "Son",
                    contactNumber: "+1-555-0178",
                },
                registeredBy: admin ? admin._id : null,
                vitals: [
                    {
                        bloodPressure: "118/76",
                        heartRate: "70",
                        temperature: 98.6,
                        weight: 64,
                        notes: "Recovered and discharged",
                    },
                ],
            },
        ];

        // Seed Patients table
        for (const p of samplePatients) {
            const exists = await Patient.findOne({ email: p.email });
            if (!exists) {
                await Patient.create(p);
                console.log(` Created patient: ${p.firstName} ${p.lastName}`);
            } else {
                console.log(` Patient already exists: ${p.email}`);
            }
        }

        // Seed Appointment table
        const firstPatient = await Patient.findOne({ email: "robert.miller@example.com" });
        const firstDoctor = await Doctor.findOne({ email: "doctor@pms.com" });

        if (firstPatient && firstDoctor) {
            const todayStr = new Date().toISOString().slice(0, 10);
            const apptDate = new Date(todayStr);
            const apptTime = "10:30 AM";

            const apptExists = await Appointment.findOne({
                patient: firstPatient._id,
                doctor: firstDoctor._id,
                date: apptDate,
                time: apptTime,
            });

            if (!apptExists) {
                await Appointment.create({
                    patient: firstPatient._id,
                    doctor: firstDoctor._id,
                    date: apptDate,
                    time: apptTime,
                    status: "Scheduled",
                    reason: "Routine Cardiac Checkup",
                    notes: "Follow-up on blood pressure medication",
                    createdBy: receptionist ? receptionist._id : admin?._id || null,
                });
                console.log(` Created appointment: ${firstPatient.firstName} ${firstPatient.lastName} with ${firstDoctor.name} on ${todayStr} at ${apptTime}`);
            } else {
                console.log(" Appointment already exists for today.");
            }
        }

        console.log("\n Dummy users, doctors, patients, and appointment seeded successfully!");
        process.exit();
    } catch (error) {
        console.error(` Error seeding data: ${error.message}`);
        process.exit(1);
    }
};

const destroyData = async () => {
    try {
        await connectDB();
        await User.deleteMany({ email: { $in: users.map((u) => u.email) } });
        await Doctor.deleteMany({ email: { $in: sampleDoctors.map((d) => d.email) } });
        const patientsToDelete = await Patient.find({
            email: {
                $in: [
                    "robert.miller@example.com",
                    "emily.davis@example.com",
                    "aarav.sharma@example.com",
                    "sophia.patel@example.com",
                ],
            },
        });
        await Appointment.deleteMany({
            patient: { $in: patientsToDelete.map((p) => p._id) },
        });
        await Patient.deleteMany({
            _id: { $in: patientsToDelete.map((p) => p._id) },
        });
        console.log(" Dummy data destroyed successfully!");
        process.exit();
    } catch (error) {
        console.error(` Error destroying data: ${error.message}`);
        process.exit(1);
    }
};

if (process.argv[2] === "-d") {
    destroyData();
} else {
    importData();
}

