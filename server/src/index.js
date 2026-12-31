import express from "express";
import dotenv from "dotenv";
import pool from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import cookieParser from "cookie-parser";
import readingRoutes from "./routes/reading.routes.js";
import reportRoutes from "./routes/report.routes.js";



dotenv.config();

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);

app.use("/api/readings", readingRoutes);

app.use("/api/reports", reportRoutes);

app.get("/", (req, res) => {
    res.send("Sweety API is running");
});


const PORT = process.env.PORT || 4000;

const startServer = async () => {
    try {
        await pool.query("SELECT 1");

        console.log("PostgreSQL connected successfully");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Database connection failed:", error.message);
        process.exit(1);
    }
};


startServer();