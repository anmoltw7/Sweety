import test from "node:test";
import assert from "node:assert/strict";

import {
    validateReading
} from "../src/utils/validateReading.js";

const validReading = {
    date: "2026-10-15",
    slot: "morning",
    value: 120
};

test("Accepts a valid reading", () => {
    assert.equal(validateReading(validReading), null);
});

test("Rejects missing glucose value", () => {
    assert.equal(
        validateReading({ ...validReading, value: "" }),
        "Please enter a glucose value."
    );
});

test("Rejects glucose below 40", () => {
    assert.notEqual(
        validateReading({ ...validReading, value: 39 }),
        null
    );
});

test("Rejects glucose above 600", () => {
    assert.notEqual(
        validateReading({ ...validReading, value: 601 }),
        null
    );
});

test("Rejects decimal glucose values", () => {
    assert.notEqual(
        validateReading({ ...validReading, value: 120.5 }),
        null
    );
});

test("Accepts boundary values 40 and 600", () => {
    assert.equal(
        validateReading({ ...validReading, value: 40 }),
        null
    );

    assert.equal(
        validateReading({ ...validReading, value: 600 }),
        null
    );
});

test("Rejects invalid time slots", () => {
    assert.notEqual(
        validateReading({ ...validReading, slot: "night" }),
        null
    );
});

test("Rejects future dates", () => {
    assert.equal(
        validateReading({ ...validReading, date: "2099-01-01" }),
        "Date cannot be in the future."
    );
});

test("Rejects invalid calendar dates", () => {
    assert.notEqual(
        validateReading({ ...validReading, date: "2026-02-30" }),
        null
    );
});