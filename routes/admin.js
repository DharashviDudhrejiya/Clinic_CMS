const express = require("express");
const { getClient } = require("../config/api");
const extractToken = require("../middleware/auth");

const router = express.Router();

router.use(extractToken);

// GET /api/admin/clinic
router.get("/clinic", async (req, res) => {
  try {
    const client = getClient(req.token);
    const response = await client.get("/admin/clinic");
console.log("\n--- CLINIC RESPONSE ---");
console.log(JSON.stringify(response.data, null, 2));
res.json(response.data);
   
  } catch (err) {
    res.status(err.response?.status || 500).json({
      message: err.response?.data?.message || "Failed to fetch clinic info",
    });
  }
});

// GET /api/admin/users
router.get("/users", async (req, res) => {
  try {
    const client = getClient(req.token);
    const response = await client.get("/admin/users");
    res.json(response.data);
  } catch (err) {
    res.status(err.response?.status || 500).json({
      message: err.response?.data?.message || "Failed to fetch users",
    });
  }
});

// POST /api/admin/users
router.post("/users", async (req, res) => {
  try {
    const client = getClient(req.token);

    const body = {
      name:     req.body.name,
      email:    req.body.email,
      password: req.body.password,
      role:     req.body.role,
    };

    console.log("\n--- CREATE USER REQUEST ---");
    console.log("Sending:", JSON.stringify(body, null, 2));

    const response = await client.post("/admin/users", body);
    console.log("Success:", JSON.stringify(response.data, null, 2));
    res.status(201).json(response.data);

  } catch (err) {
    const status  = err.response?.status || 500;
    const errData = err.response?.data;

    console.error("\n--- CREATE USER ERROR ---");
    console.error("Status:", status);
    console.error("Backend said:", JSON.stringify(errData, null, 2));

    res.status(status).json(errData || { message: "Failed to create user" });
  }
});

module.exports = router;