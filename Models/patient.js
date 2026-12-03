const mongoose = require("mongoose");

const vitalsSchema = new mongoose.Schema(
    {
        bloodPressure: String,
        heartRate: String,
        temperature: Number,
        weight: Number,
        notes: String,
        date: { type: Date, default: Date.now },
    },
    { _id: false }
);

const PatientSchema = new mongoose.Schema(
    {
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        DOB: { type: Date, required: true },
        gender: { type: String, enum: ["male", "female", "other", "Male", "Female", "Other"], required: true },
        contactNumber: { type: String, required: false },
        email: { type: String, trim: true, unique: true, lowercase: true, required: true },
        phone: { type: String, required: true, trim: true },
        address: { type: String },
        bloodGroup: { type: String, enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"], default: "B+" },
        status: { type: String, enum: ["Active", "Discharged", "active", "discharged"], default: "Active" },
        allergicReaction: { type: String },
        chronicCondition: { type: String },
        emergencyContact: {
            name: String,
            relationship: String,
            contactNumber: String,
        },
        vitals: [vitalsSchema],
        registeredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    },
    { timestamps: true }
);

PatientSchema.virtual("age").get(function () {
    if (!this.DOB) return null;
    const diff = Date.now() - new Date(this.DOB).getTime();
    return Math.abs(new Date(diff).getUTCFullYear() - 1970);
});

PatientSchema.set("toJSON", { virtuals: true });
PatientSchema.index({ firstName: "text", lastName: "text", phone: "text", email: "text" });

module.exports = mongoose.model("Patient", PatientSchema);