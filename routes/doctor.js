const express = require("express");
const { getClient } = require("../config/api");
const extractToken = require("../middleware/auth");

const router = express.Router();

router.use(extractToken);

// GET /api/doctor/queue
// Today's queue for the doctor
router.get("/queue", async (req, res) => {
  try {
    const client = getClient(req.token);
    const response = await client.get("/doctor/queue");
    res.json(response.data);
  } catch (err) {
    res.status(err.response?.status || 500).json({
      message: err.response?.data?.message || "Failed to fetch queue",
    });
  }
});

// POST /api/doctor/prescriptions/:appointmentId
// Add a prescription for an appointment
router.post("/prescriptions/:appointmentId", async (req, res) => {
  try {
    const client = getClient(req.token);
    const response = await client.post(`/prescriptions/${req.params.appointmentId}`, req.body);
    res.status(201).json(response.data);
  } catch (err) {
    res.status(err.response?.status || 500).json({
      message: err.response?.data?.message || "Failed to add prescription",
    });
  }
});

// POST /api/doctor/reports/:appointmentId
// Add a report for an appointment
router.post("/reports/:appointmentId", async (req, res) => {
  try {
    const client = getClient(req.token);
    const response = await client.post(`/reports/${req.params.appointmentId}`, req.body);
    res.status(201).json(response.data);
  } catch (err) {
    res.status(err.response?.status || 500).json({
      message: err.response?.data?.message || "Failed to add report",
    });
  }
});

module.exports = router;
