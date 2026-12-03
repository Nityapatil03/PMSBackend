const asyncHandler = require("express-async-handler");
const Doctor = require("../Models/Doctor");

// Get Doctors
const getDoctors = asyncHandler(async (req, res) => {
  const { search = "" } = req.query;
  const query = search
    ? {
        $or: [
          { name: { $regex: search, $options: "i" } },
          { specialization: { $regex: search, $options: "i" } },
        ],
      }
    : {};
  const doctors = await Doctor.find(query).sort({ name: 1 });
  res.json({ success: true, count: doctors.length, doctors });
});

// Get Doctor by ID
const getDoctorById = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) {
    return res.status(404).json({ success: false, message: "Doctor not found" });
  }
  res.json({ success: true, doctor });
});

// Create Doctor
const createDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.create(req.body);
  res.status(201).json({ success: true, doctor });
});

// Update Doctor
const updateDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!doctor) {
    return res.status(404).json({ success: false, message: "Doctor not found" });
  }
  res.json({ success: true, doctor });
});

// Delete Doctor
const deleteDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findByIdAndDelete(req.params.id);
  if (!doctor) {
    return res.status(404).json({ success: false, message: "Doctor not found" });
  }
  res.json({ success: true, message: "Doctor Deleted" });
});

module.exports = {
  getDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor,
};
