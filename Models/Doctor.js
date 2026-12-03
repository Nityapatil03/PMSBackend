const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        specialization: { type: String, required: true, trim: true },
        email: { type: String, required: true, lowercase: true },
        phone: { type: String, required: true },
        department: { type: String, trim: true },
        AvailableDays: { type: [String], enum: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] },
        Availablefrom: { type: String, default: "09:00" },
        AvailableTo: { type: String, default: "17:00" },
        status: { type: String, enum: ["Active", "OnLeave", "Inactive"], default: "Active" },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Doctor", doctorSchema);
