
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");
const eventRoutes = require("./routes/eventRoutes");
const authRoutes = require("./routes/authRoutes");
const registrationRoutes = require("./routes/registrationRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

// TEST BACKEND
app.get("/", (req, res) => {
    res.send("Eventify Backend is running!");
});

// TEST MYSQL CONNECTION
app.get("/api/health", async (req, res) => {
    try {
        await db.query("SELECT 1");

        res.json({
            status: "success",
            message: "Backend and MySQL connected!"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: "error",
            message: "MySQL connection failed"
        });
    }
});

// EVENT ROUTES
app.use("/api/events", eventRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/registrations", registrationRoutes);
app.use("/api/admin", adminRoutes);
// START SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Eventify server running on port ${PORT}`);
});
