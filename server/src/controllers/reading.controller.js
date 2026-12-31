import pool from "../config/db.js";
import {
    validateReading,
    slots
} from "../utils/validateReading.js";

export const addReading = async (req, res) => {
    try {
        // 1. Validate input
        const validationError = validateReading(req.body);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const { date, slot, value } = req.body;

        // 2. Get authenticated user
        const userId = req.user.id;

        // 3. Insert reading
        const result = await pool.query(
            `INSERT INTO readings
             (user_id, reading_date, slot, value)
             VALUES ($1, $2, $3, $4)
             RETURNING id, user_id,
                       reading_date::text AS date,
                       slot, value`,
            [userId, date, slot, value]
        );

        // 4. Return response
        return res.status(201).json({
            message: "Reading added successfully",
            reading: result.rows[0]
        });

    } catch (error) {
        // Duplicate slot
        if (error.code === "23505") {
            const slotName = slots[req.body.slot];

            return res.status(409).json({
                message: `You already have a reading for ${slotName} on this date.`
            });
        }

        console.error(error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

export const getReadings = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT id, user_id,
                    reading_date::text AS date,
                    slot, value
             FROM readings
             WHERE user_id = $1
             ORDER BY reading_date DESC, id ASC`,
            [userId]
        );

        return res.status(200).json({
            readings: result.rows
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

export const updateReading = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        // Validate reading ID
        if (!/^\d+$/.test(id) ||
            Number(id) < 1 ||
            Number(id) > 2147483647) {
            return res.status(400).json({
                message: "Invalid reading ID"
            });
        }

        // Validate input
        const validationError = validateReading(req.body);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const { date, slot, value } = req.body;

        // Update reading
        const result = await pool.query(
            `UPDATE readings
             SET reading_date = $1,
                 slot = $2,
                 value = $3
             WHERE id = $4 AND user_id = $5
             RETURNING id, user_id,
                       reading_date::text AS date,
                       slot, value`,
            [date, slot, value, id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        return res.status(200).json({
            message: "Reading updated successfully",
            reading: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "A reading already exists for this slot and date."
            });
        }

        console.error(error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

export const deleteReading = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        if (!/^\d+$/.test(id) ||
            Number(id) < 1 ||
            Number(id) > 2147483647) {
            return res.status(400).json({
                message: "Invalid reading ID"
            });
        }

        const result = await pool.query(
            `DELETE FROM readings
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        return res.status(200).json({
            message: "Reading deleted successfully"
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};