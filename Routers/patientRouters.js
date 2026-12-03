const express = require("express");
const { protect, authorize } = require("../Middleware/authmiddleware");
const {
    getPatients,
    getPatientById,
    createPatient,
    updatePatient,
    deletePatient,
    addVitals,
    getStats,
} = require("../controllers/PatientController");

const router = express.Router();

router.use(protect);

router.get("/stats/summary", getStats);

router.route("/")
    .get(getPatients)
    .post(createPatient);

router.route("/:id")
    .get(getPatientById)
    .put(updatePatient)
    .delete(authorize("admin", "doctor"), deletePatient);

router.post("/:id/vitals", addVitals);

module.exports = router;
