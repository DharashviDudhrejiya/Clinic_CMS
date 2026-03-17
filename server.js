require("dotenv").config();

const express = require("express");
const path = require("path");

const authRoutes = require("./routes/auth");
const adminRoutes = require("./routes/admin");
const patientRoutes = require("./routes/patient");
const receptionistRoutes = require("./routes/receptionist");
const doctorRoutes = require("./routes/doctor");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// API proxy routes (these talk to the backend)
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/patient", patientRoutes);
app.use("/api/receptionist", receptionistRoutes);
app.use("/api/doctor", doctorRoutes);

// Serve the main HTML page for all other routes (SPA style)
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Clinic CMS running at http://localhost:${PORT}`);
});
