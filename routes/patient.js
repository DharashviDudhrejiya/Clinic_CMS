const express = require("express");
const { getClient } = require("../config/api");
const extractToken = require("../middleware/auth");

const router = express.Router();

router.use(extractToken);

// POST /api/patient/appointments
router.post("/appointments", async (req, res) => {
  try {
    const client = getClient(req.token);

    const body = {
  appointmentDate: req.body.date,
  timeSlot:        req.body.timeSlot,
};
    console.log("\n--- BOOK APPOINTMENT ---");
    console.log("Sending:", JSON.stringify(body));

    const response = await client.post("/appointments", body);
    console.log("Success:", JSON.stringify(response.data));
    res.status(201).json(response.data);

  } catch (err) {
    const status  = err.response?.status || 500;
    const errData = err.response?.data;
    console.error("\n--- BOOK APPOINTMENT ERROR ---");
    console.error("Status:", status);
    console.error("Backend said:", JSON.stringify(errData));
    res.status(status).json(errData || { message: "Failed to book appointment" });
  }
});

// GET /api/patient/appointments
router.get("/appointments", async (req, res) => {
  try {
    const client = getClient(req.token);
    const response = await client.get("/appointments/my");
    res.json(response.data);
  } catch (err) {
    res.status(err.response?.status || 500).json({
      message: err.response?.data?.message || "Failed to fetch appointments",
    });
  }
});

// GET /api/patient/appointments/:id
router.get("/appointments/:id", async (req, res) => {
  try {
    const client = getClient(req.token);
    const response = await client.get(`/appointments/${req.params.id}`);
    res.json(response.data);
  } catch (err) {
    res.status(err.response?.status || 500).json({
      message: err.response?.data?.message || "Failed to fetch appointment details",
    });
  }
});

// GET /api/patient/prescriptions
router.get("/prescriptions", async (req, res) => {
  try {
    const client = getClient(req.token);
    const response = await client.get("/prescriptions/my");
    res.json(response.data);
  } catch (err) {
    res.status(err.response?.status || 500).json({
      message: err.response?.data?.message || "Failed to fetch prescriptions",
    });
  }
});

// GET /api/patient/reports
router.get("/reports", async (req, res) => {
  try {
    const client = getClient(req.token);
    const response = await client.get("/reports/my");
    res.json(response.data);
  } catch (err) {
    res.status(err.response?.status || 500).json({
      message: err.response?.data?.message || "Failed to fetch reports",
    });
  }
});

module.exports = router;