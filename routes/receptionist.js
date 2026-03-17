const express = require("express");
const { getClient } = require("../config/api");
const extractToken = require("../middleware/auth");

const router = express.Router();

router.use(extractToken);

// GET /api/receptionist/queue?date=YYYY-MM-DD
router.get("/queue", async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) {
      return res.status(400).json({ message: "date query param is required (YYYY-MM-DD)" });
    }
    const client = getClient(req.token);
    const response = await client.get(`/queue?date=${date}`);

    // Log full response so we can see exact field names
    console.log("\n--- QUEUE RESPONSE ---");
    console.log(JSON.stringify(response.data, null, 2));

    res.json(response.data);
  } catch (err) {
    const status  = err.response?.status || 500;
    const errData = err.response?.data;
    console.error("\n--- QUEUE ERROR ---");
    console.error("Status:", status);
    console.error("Backend said:", JSON.stringify(errData));
    res.status(status).json(errData || { message: "Failed to fetch queue" });
  }
});

// PATCH /api/receptionist/queue/:id
router.patch("/queue/:id", async (req, res) => {
  try {
    const client = getClient(req.token);

    console.log("\n--- UPDATE QUEUE STATUS ---");
    console.log("ID:", req.params.id);
    console.log("Body:", JSON.stringify(req.body));

    const response = await client.patch(`/queue/${req.params.id}`, req.body);

    console.log("Success:", JSON.stringify(response.data));
    res.json(response.data);
  } catch (err) {
    const status  = err.response?.status || 500;
    const errData = err.response?.data;
    console.error("\n--- UPDATE QUEUE ERROR ---");
    console.error("Status:", status);
    console.error("Backend said:", JSON.stringify(errData));
    res.status(status).json(errData || { message: "Failed to update queue status" });
  }
});

module.exports = router;