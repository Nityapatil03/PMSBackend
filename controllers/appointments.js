const asyncHandler = require("express-async-handler");
const Appointment = require("../Models/Appointment");

// @desc    Get all appointments (filterable by status, doctor, patient, date)
// @route   GET /api/appointments
// @access  Protected
const getAppointments = asyncHandler(async (req, res) => {
  const { status, doctor, patient, date } = req.query;
  const query = {};

  if (status) query.status = status;
  if (doctor) query.doctor = doctor;
  if (patient) query.patient = patient;
  if (date) {
    const start = new Date(date);
    const end = new Date(date);
    end.setDate(end.getDate() + 1);
    query.date = { $gte: start, $lt: end };
  }

  const appointments = await Appointment.find(query)
    .populate("patient", "firstName lastName phone email")
    .populate("doctor", "name specialization department")
    .sort({ date: 1, time: 1 });

  res.json({ success: true, count: appointments.length, appointments });
});

// @desc    Get single appointment by ID
// @route   GET /api/appointments/:id
// @access  Protected
const getAppointmentById = asyncHandler(async (req, res) => {
  const appt = await Appointment.findById(req.params.id)
    .populate("patient")
    .populate("doctor");

  if (!appt) {
    res.status(404);
    throw new Error("Appointment not found");
  }

  res.json({ success: true, appointment: appt });
});

// @desc    Create new appointment
// @route   POST /api/appointments
// @access  Protected
const createAppointment = asyncHandler(async (req, res) => {
  const patient = req.body.patient || req.body.patientId;
  const doctor = req.body.doctor || req.body.doctorId;
  const date = req.body.date || req.body.appointmentDate;
  const time = req.body.time || req.body.appointmentTime;
  const reason = req.body.reason || req.body.resaon;
  const notes = req.body.notes || req.body.note;
  const status = req.body.status || "Scheduled";

  if (!patient || !doctor || !date || !time) {
    res.status(400);
    throw new Error("Patient, doctor, date, and time are required");
  }

  const conflict = await Appointment.findOne({
    doctor,
    date: new Date(date),
    time,
    status: { $ne: "Cancelled" },
  });

  if (conflict) {
    res.status(409);
    throw new Error("This doctor already has an appointment at that date and time");
  }

  const appt = await Appointment.create({
    patient,
    doctor,
    date,
    time,
    status: status || "Scheduled",
    reason,
    notes,
    createdBy: req.user ? req.user._id : null,
  });

  const populated = await appt.populate([
    { path: "patient", select: "firstName lastName phone email" },
    { path: "doctor", select: "name specialization department" },
  ]);

  res.status(201).json({ success: true, appointment: populated });
});

// @desc    Update appointment
// @route   PUT /api/appointments/:id
// @access  Protected
const updateAppointment = asyncHandler(async (req, res) => {
  const updateData = { ...req.body };
  if (req.body.patientId) updateData.patient = req.body.patientId;
  if (req.body.doctorId) updateData.doctor = req.body.doctorId;
  if (req.body.appointmentDate) updateData.date = req.body.appointmentDate;
  if (req.body.appointmentTime) updateData.time = req.body.appointmentTime;

  const appt = await Appointment.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  })
    .populate("patient", "firstName lastName phone email")
    .populate("doctor", "name specialization department");

  if (!appt) {
    res.status(404);
    throw new Error("Appointment not found");
  }

  res.json({ success: true, appointment: appt });
});

// @desc    Delete appointment
// @route   DELETE /api/appointments/:id
// @access  Protected
const deleteAppointment = asyncHandler(async (req, res) => {
  const appt = await Appointment.findByIdAndDelete(req.params.id);

  if (!appt) {
    res.status(404);
    throw new Error("Appointment not found");
  }

  res.json({ success: true, message: "Appointment removed" });
});

module.exports = {
  getAppointments,
  getAppointment: getAppointments,
  getAppointmentById,
  createAppointment,
  createApppointment: createAppointment,
  updateAppointment,
  updateappointment: updateAppointment,
  deleteAppointment,
  deleteApointment: deleteAppointment,
};
