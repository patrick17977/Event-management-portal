
const express = require("express");
const router = express.Router();
const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

// REGISTER FOR AN EVENT
router.post("/:eventId", authMiddleware, async (req, res) => {
    try {
        const eventId = Number(req.params.eventId);
        const userId = req.user.userId;

        if (!Number.isInteger(eventId) || eventId <= 0) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        // Check event existence
        const [events] = await db.execute(
            "SELECT event_id, capacity FROM events WHERE event_id = ?",
            [eventId]
        );

        if (events.length === 0) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        // Check existing registration
        const [existing] = await db.execute(
            `SELECT registration_id, status
             FROM registrations
             WHERE user_id = ? AND event_id = ?`,
            [userId, eventId]
        );

        if (existing.length > 0 && existing[0].status === "registered") {
            return res.status(409).json({
                message: "You have already registered for this event"
            });
        }

        // Check event capacity
        const [counts] = await db.execute(
            `SELECT COUNT(*) AS total
             FROM registrations
             WHERE event_id = ? AND status = 'registered'`,
            [eventId]
        );

        if (counts[0].total >= events[0].capacity) {
            return res.status(400).json({
                message: "Sorry, this event is full"
            });
        }

        // Reactivate cancelled registration or create a new one
        if (existing.length > 0) {
            await db.execute(
                `UPDATE registrations
                 SET status = 'registered',
                     registered_at = CURRENT_TIMESTAMP
                 WHERE registration_id = ?`,
                [existing[0].registration_id]
            );
        } else {
            await db.execute(
                `INSERT INTO registrations (user_id, event_id)
                 VALUES (?, ?)`,
                [userId, eventId]
            );
        }

        res.status(201).json({
            message: "Registration successful!"
        });

    } catch (error) {
        console.error("Registration error:", error);

        res.status(500).json({
            message: "Registration failed"
        });
    }
});


// GET MY REGISTRATIONS
router.get("/my", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;

        const [registrations] = await db.execute(
            `SELECT
                r.registration_id,
                r.registered_at,
                r.status,
                e.event_id,
                e.title,
                e.category,
                e.event_date,
                e.event_time,
                e.venue,
                e.fee
             FROM registrations r
             JOIN events e ON r.event_id = e.event_id
             WHERE r.user_id = ?
             AND r.status = 'registered'
             ORDER BY r.registered_at DESC`,
            [userId]
        );

        res.json(registrations);

    } catch (error) {
        console.error("Fetch registrations error:", error);

        res.status(500).json({
            message: "Unable to fetch your registrations"
        });
    }
});


// CANCEL EVENT REGISTRATION
router.delete("/:registrationId", authMiddleware, async (req, res) => {
    try {
        const registrationId = Number(req.params.registrationId);
        const userId = req.user.userId;

        if (!Number.isInteger(registrationId) || registrationId <= 0) {
            return res.status(400).json({
                message: "Invalid registration ID"
            });
        }

        const [result] = await db.execute(
            `UPDATE registrations
             SET status = 'cancelled'
             WHERE registration_id = ?
             AND user_id = ?
             AND status = 'registered'`,
            [registrationId, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Registration not found or already cancelled"
            });
        }

        res.json({
            message: "Registration cancelled successfully!"
        });

    } catch (error) {
        console.error("Cancellation error:", error);

        res.status(500).json({
            message: "Unable to cancel registration"
        });
    }
});


// EXPORT ROUTER
module.exports = router;
