const express = require("express");
const { protect } = require("../Middleware/authmiddleware");
const {
  getAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  deleteAppointment,
} = require("../controllers/appointments");

const router = express.Router();

router.use(protect);

router.route("/")
  .get(getAppointments)
  .post(createAppointment);

router.route("/:id")
  .get(getAppointmentById)
  .put(updateAppointment)
  .delete(deleteAppointment);

module.exports = router;
