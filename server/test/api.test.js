import test, { after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import request from "supertest";

import app from "../src/app.js";
import pool from "../src/config/db.js";

const emails = [];
const password = "TestPassword123";

const createAccount = async () => {
    const agent = request.agent(app);
    const email = `test-${randomUUID()}@example.test`;

    emails.push(email);

    await agent.post("/api/auth/signup")
        .send({
            name: "Test Patient",
            email,
            password
        })
        .expect(201);

    await agent.post("/api/auth/login")
        .send({ email, password })
        .expect(200);

    return agent;
};

// Remove temporary test accounts and their readings
after(async () => {
    try {
        await pool.query(
            "DELETE FROM users WHERE email = ANY($1::text[])",
            [emails]
        );
    } finally {
        await pool.end();
    }
});

test("Rejects unauthenticated reading requests", async () => {
    await request(app)
        .get("/api/readings")
        .expect(401);
});

test("Rejects duplicate readings", async () => {
    const agent = await createAccount();

    const reading = {
        date: "2026-10-15",
        slot: "morning",
        value: 120
    };

    await agent.post("/api/readings")
        .send(reading)
        .expect(201);

    await agent.post("/api/readings")
        .send(reading)
        .expect(409);
});

test("Prevents access to another user's readings", async () => {
    const firstUser = await createAccount();
    const secondUser = await createAccount();

    const reading = {
        date: "2026-10-15",
        slot: "morning",
        value: 120
    };

    const response = await firstUser
        .post("/api/readings")
        .send(reading)
        .expect(201);

    const id = response.body.reading.id;

    const secondResponse = await secondUser
        .get("/api/readings")
        .expect(200);

    assert.equal(secondResponse.body.readings.length, 0);

    await secondUser.put(`/api/readings/${id}`)
        .send({ ...reading, value: 140 })
        .expect(404);

    await secondUser.delete(`/api/readings/${id}`)
        .expect(404);
});

test("Calculates report statistics correctly", async () => {
    const agent = await createAccount();

    await agent.post("/api/readings")
        .send({
            date: "2026-10-15",
            slot: "morning",
            value: 100
        })
        .expect(201);

    await agent.post("/api/readings")
        .send({
            date: "2026-10-15",
            slot: "after_lunch",
            value: 140
        })
        .expect(201);

    const response = await agent
        .get("/api/reports?date=2026-10-15")
        .expect(200);

    const daily = response.body.daily;

    assert.equal(daily.highest, 140);
    assert.equal(daily.lowest, 100);
    assert.equal(daily.average, 120);
    assert.equal(daily.count, 2);
});