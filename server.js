const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

// Connect to MongoDB
connectDB();

const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://pms-frontend-one-chi.vercel.app",
    "https://pms-frontend-mauve-five.vercel.app",
    ...(process.env.CLIENT_URL
        ? process.env.CLIENT_URL.split(",").map((u) => u.trim().replace(/\/+$/, "")).filter(Boolean)
        : []),
];

const isAllowedOrigin = (origin) => {
    if (allowedOrigins.includes(origin)) return true;
    try {
        const { protocol, hostname } = new URL(origin);
        return (
            protocol === "https:" &&
            hostname.startsWith("pms-frontend") &&
            hostname.endsWith(".vercel.app")
        );
    } catch {
        return false;
    }
};

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || isAllowedOrigin(origin)) {
            return callback(null, true);
        }
        return callback(new Error(`Not allowed by CORS: ${origin}`));
    },
    credentials: true
}));
app.use(express.json());
if (process.env.NODE_ENV !== "production") app.use(require("morgan")("dev"));

app.get("/api/health", (req, res) => {
    res.json({ message: "PMS API is Running" });
});

const authRoutes = require("./Routers/authRouters");
const patientRoutes = require("./Routers/patientRouters");
const doctorRoutes = require("./Routers/doctorRouters");
const appointmentRoutes = require("./Routers/appointmentRouters"); // Uncomment once appointmentRouters.js is created


app.use("/api/auth", authRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);

app.get("/", (req, res) => {
    res.json({ message: "Welcome to the Patient Management System API" });
});

const { notFound, errorHandler } = require("./Middleware/errormiddleware");
app.use(notFound);
app.use(errorHandler);

const Port = process.env.PORT || 5000;

app.listen(Port, () => {
    console.log(`Server is running on port ${Port}`);
});
