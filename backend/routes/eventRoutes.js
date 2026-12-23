
const express = require("express");
const router = express.Router();
const db = require("../config/db");

router.get("/", async (req, res) => {
    try {
        const [events] = await db.execute(
            "SELECT * FROM events ORDER BY event_date, event_time"
        );

        res.json(events);
    } catch (error) {
    console.error("Error fetching events:", error);

    res.status(500).json({
        message: "Unable to fetch events",
        error: error.message
    });
}
});

module.exports = router;
