import bcrypt from "bcryptjs";
import pool from "../src/config/db.js";

const name = "Demo Patient";
const email = "demo@sweety.test";
const password = "SweetyDemo123";

try {
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create demo user
    const result = await pool.query(
        `INSERT INTO users (name, email, password_hash)
         VALUES ($1, $2, $3)
         ON CONFLICT (email) DO UPDATE
         SET name = EXCLUDED.name,
             password_hash = EXCLUDED.password_hash
         RETURNING id`,
        [name, email, hashedPassword]
    );

    const userId = result.rows[0].id;

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

    // Add sample readings for all report periods
    await pool.query(
        `INSERT INTO readings
         (user_id, reading_date, slot, value)
         VALUES
         ($1, $2::date, 'morning', 110),
         ($1, $2::date, 'after_breakfast', 145),
         ($1, $2::date, 'after_lunch', 128),

         ($1, date_trunc('month', $2::date::timestamp)
             ::date, 'after_dinner', 132),

         ($1, (date_trunc('month', $2::date::timestamp)
             - INTERVAL '1 month')::date, 'morning', 115),

         ($1, (date_trunc('month', $2::date::timestamp)
             - INTERVAL '1 day')::date, 'after_lunch', 150)

         ON CONFLICT (user_id, reading_date, slot)
         DO NOTHING`,
        [userId, today]
    );

    console.log("Seed completed successfully");
    console.log("Demo email:", email);
    console.log("Demo password:", password);

} catch (error) {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;

} finally {
    await pool.end();
}