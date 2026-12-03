const express = require("express");
const {
  getDoctors,
  createDoctor,
  getDoctorById,
  deleteDoctor,
  updateDoctor,
} = require("../controllers/doctorController");
const { protect, authorize } = require("../Middleware/authmiddleware");

const router = express.Router();

router.use(protect);

router.route("/")
  .get(getDoctors)
  .post(authorize("admin"), createDoctor);

router.route("/:id")
  .get(getDoctorById)
  .put(authorize("admin"), updateDoctor)
  .delete(authorize("admin"), deleteDoctor);

module.exports = router;
