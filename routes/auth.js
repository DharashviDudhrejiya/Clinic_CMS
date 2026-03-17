const express = require("express");
const { getClient } = require("../config/api");

const router = express.Router();

// POST /api/auth/login
// Forwards login request to the real backend and returns the JWT
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const client = getClient();
    const response = await client.post("/auth/login", { email, password });

    // Pass along whatever the backend returns
    return res.status(200).json(response.data);
  } catch (err) {
    const status = err.response?.status || 500;
    const message = err.response?.data?.message || "Login failed";
    return res.status(status).json({ message });
  }
});

module.exports = router;
