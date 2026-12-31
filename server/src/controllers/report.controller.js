import pool from "../config/db.js";
import { validateReading } from "../utils/validateReading.js";

// Helper function to calculate statistics
const getSummary = async (userId, startDate, endDate) => {
    const result = await pool.query(
        `SELECT
            MAX(value) AS highest,
            MIN(value) AS lowest,
            ROUND(AVG(value), 1)::float8 AS average,
            COUNT(*)::int AS count
         FROM readings
         WHERE user_id = $1
         AND reading_date BETWEEN $2 AND $3`,
        [userId, startDate, endDate]
    );

    return result.rows[0];
};

export const getReports = async (req, res) => {
    try {
        const { date } = req.query;
        const userId = req.user.id;

        // Reuse date validation
        const validationError = validateReading({
            date,
            slot: "morning",
            value: 100
        });

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        // Calculate date ranges
        const result = await pool.query(
            `SELECT
                date_trunc('month', $1::date::timestamp)
                    ::date::text AS month_start,

                (date_trunc('month', $1::date::timestamp)
                    - INTERVAL '1 month')
                    ::date::text AS previous_start,

                (date_trunc('month', $1::date::timestamp)
                    - INTERVAL '1 day')
                    ::date::text AS previous_end`,
            [date]
        );

        const {
            month_start,
            previous_start,
            previous_end
        } = result.rows[0];

        // Calculate three report summaries
        const [daily, monthToDate, monthly] =
            await Promise.all([
                getSummary(userId, date, date),

                getSummary(
                    userId,
                    month_start,
                    date
                ),

                getSummary(
                    userId,
                    previous_start,
                    previous_end
                )
            ]);

        // Fetch individual daily readings
        const dailyReadings = await pool.query(
            `SELECT id, slot, value,
                    reading_date::text AS date
             FROM readings
             WHERE user_id = $1
             AND reading_date = $2
             ORDER BY CASE slot
                 WHEN 'morning' THEN 1
                 WHEN 'after_breakfast' THEN 2
                 WHEN 'after_lunch' THEN 3
                 WHEN 'after_dinner' THEN 4
             END`,
            [userId, date]
        );

        return res.status(200).json({
            daily: {
                start: date,
                end: date,
                ...daily,
                readings: dailyReadings.rows
            },

            monthToDate: {
                start: month_start,
                end: date,
                ...monthToDate
            },

            monthly: {
                start: previous_start,
                end: previous_end,
                ...monthly
            }
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};