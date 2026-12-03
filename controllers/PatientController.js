const asyncHandler = require("express-async-handler");
const Patient = require("../Models/patient");

// @desc  Get all Patients (support Search, status filter, pagination, sort)
// @route GET /api/patients?search=&status=&page=1&limit=20&sort=createdAt:desc
const getPatients = asyncHandler(async (req, res) => {
    const { search = "", status = "", page = 1, limit = 20, sort = "" } = req.query;

    const query = {};
    if (status) query.status = status;
    if (search) {
        const searchPattern = new RegExp(search, "i");
        query.$or = [
            { firstName: { $regex: searchPattern } },
            { lastName: { $regex: searchPattern } },
            { phone: { $regex: searchPattern } },
            { email: { $regex: searchPattern } },
        ];
    }

    const sortOptions = sort ? sort.split(":").join(" ") : "-createdAt";
    const skip = (Number(page) - 1) * Number(limit);

    const [patients, total] = await Promise.all([
        Patient.find(query).sort(sortOptions).skip(skip).limit(Number(limit)),
        Patient.countDocuments(query),
    ]);

    res.json({
        success: true,
        count: patients.length,
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        patients,
    });
});

// @desc  Get Single patient by id 
// @route GET /api/patients/:id
const getPatientById = asyncHandler(async (req, res) => {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
        res.status(404);
        throw new Error("Patient not found");
    }

    res.status(200).json({ success: true, patient });
});

// @desc  Create a new patient record
// @route POST /api/patients
const createPatient = asyncHandler(async (req, res) => {
    const { email } = req.body;
    if (email) {
        const existingPatient = await Patient.findOne({ email: email.toLowerCase().trim() });
        if (existingPatient) {
            res.status(400);
            throw new Error(`A patient with email '${email}' already exists. Use a different email or update the existing patient.`);
        }
    }

    const patientData = {
        ...req.body,
        registeredBy: req.user ? req.user._id : undefined,
    };
    const patient = await Patient.create(patientData);
    res.status(201).json({ success: true, patient });
});

// @desc  Update a patient 
// @route PUT /api/patients/:id
const updatepatient = asyncHandler(async (req, res) => {
    const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    });

    if (!patient) {
        res.status(404);
        throw new Error("Patient not found");
    }

    res.status(200).json({ success: true, patient });
});

// @desc  Delete a patient 
// @route DELETE /api/patients/:id
const deletePatient = asyncHandler(async (req, res) => {
    const patient = await Patient.findByIdAndDelete(req.params.id);

    if (!patient) {
        res.status(404);
        throw new Error("Patient not found");
    }

    res.json({ success: true, message: "Patient deleted" });
});

// @desc  Add a vital entry to a patient's history  
// @route POST /api/patients/:id/vitals
const addVitals = asyncHandler(async (req, res) => {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
        res.status(404);
        throw new Error("Patient not found");
    }

    if (!patient.vitals) {
        patient.vitals = [];
    }

    const newVital = {
        ...req.body,
        date: req.body.date || Date.now(),
    };

    patient.vitals.push(newVital);
    await patient.save();

    res.status(201).json({ success: true, vitals: patient.vitals });
});

// @desc  Dashboard summary stats
// @route GET /api/patients/stats/dashboard-summary
const getStats = asyncHandler(async (req, res) => {
    const [total, active, discharged, byGender] = await Promise.all([
        Patient.countDocuments(),
        Patient.countDocuments({ status: "Active" }),
        Patient.countDocuments({ status: "Discharged" }),
        Patient.aggregate([
            { $group: { _id: "$gender", count: { $sum: 1 } } }
        ]),
    ]);

    res.json({ success: true, total, active, discharged, byGender });
});

module.exports = {
    getPatients,
    getPatientById,
    createPatient,
    updatepatient,
    updatePatient: updatepatient,
    deletePatient,
    addVitals,
    getStats,
};
