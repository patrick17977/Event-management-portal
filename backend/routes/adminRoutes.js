
const express = require("express");
const router = express.Router();

const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// ADMIN: ADD NEW EVENT
router.post(
    "/events",
    authMiddleware,
    adminMiddleware,
    async (req, res) => {
        try {
            const {
                title,
                description,
                category,
                event_date,
                event_time,
                venue,
                fee,
                capacity
            } = req.body;

            if (
                !title ||
                !description ||
                !category ||
                !event_date ||
                !event_time ||
                !venue ||
                fee === undefined ||
                capacity === undefined
            ) {
                return res.status(400).json({
                    message: "Please provide all event details."
                });
            }

            const [result] = await db.query(
                `INSERT INTO events
                (title, description, category, event_date,
                 event_time, venue, fee, capacity, created_by)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    title,
                    description,
                    category,
                    event_date,
                    event_time,
                    venue,
                    fee,
                    capacity,
                    req.user.userId
                ]
            );

            res.status(201).json({
                message: "Event added successfully!",
                eventId: result.insertId
            });

        } catch (error) {
            console.error("Add event error:", error);
            res.status(500).json({
                message: "Failed to add event."
            });
        }
    }
);

// ADMIN: UPDATE EVENT
router.put(
    "/events/:id",
    authMiddleware,
    adminMiddleware,
    async (req, res) => {
        try {
            const eventId = req.params.id;

            const {
                title,
                description,
                category,
                event_date,
                event_time,
                venue,
                fee,
                capacity
            } = req.body;

            if (
                !title ||
                !description ||
                !category ||
                !event_date ||
                !event_time ||
                !venue ||
                fee === undefined ||
                capacity === undefined
            ) {
                return res.status(400).json({
                    message: "Please provide all event details."
                });
            }

            const [result] = await db.query(
                `UPDATE events
                 SET title = ?,
                     description = ?,
                     category = ?,
                     event_date = ?,
                     event_time = ?,
                     venue = ?,
                     fee = ?,
                     capacity = ?
                 WHERE event_id = ?`,
                [
                    title,
                    description,
                    category,
                    event_date,
                    event_time,
                    venue,
                    fee,
                    capacity,
                    eventId
                ]
            );

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Event not found."
                });
            }

            res.json({
                message: "Event updated successfully!"
            });

        } catch (error) {
            console.error("Update event error:", error);
            res.status(500).json({
                message: "Failed to update event."
            });
        }
    }
);

// ADMIN: DELETE EVENT

router.delete(
    "/events/:id",
    authMiddleware,
    adminMiddleware,
    async (req, res) => {
        let connection;

        try {
            const eventId = req.params.id;

            // Get a database connection
            connection = await db.getConnection();

            // Start transaction
            await connection.beginTransaction();

            // Delete all registrations for this event
            await connection.query(
                "DELETE FROM registrations WHERE event_id = ?",
                [eventId]
            );

            // Delete the event
            const [result] = await connection.query(
                "DELETE FROM events WHERE event_id = ?",
                [eventId]
            );

            if (result.affectedRows === 0) {
                await connection.rollback();

                return res.status(404).json({
                    message: "Event not found."
                });
            }

            // Save changes
            await connection.commit();

            res.json({
                message: "Event and its registrations deleted successfully!"
            });

        } catch (error) {
            if (connection) {
                await connection.rollback();
            }

            console.error("Delete event error:", error);

            res.status(500).json({
                message: "Failed to delete event."
            });

        } finally {
            if (connection) {
                connection.release();
            }
        }
    }
);


module.exports = router;
