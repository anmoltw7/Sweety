export const slots = {
    morning: "Morning (fasting)",
    after_breakfast: "After breakfast",
    after_lunch: "After lunch",
    after_dinner: "After dinner"
};

export const validateReading = (data) => {
    const { date, slot, value } = data || {};

    // Validate required value
    if (
        value === undefined ||
        value === null ||
        value === ""
    ) {
        return "Please enter a glucose value.";
    }

    // Validate glucose range
    if (
        typeof value !== "number" ||
        !Number.isInteger(value) ||
        value < 40 ||
        value > 600
    ) {
        return "Value must be a whole number between 40 and 600 mg/dl.";
    }

    // Validate time slot
    if (
        typeof slot !== "string" ||
        !Object.hasOwn(slots, slot)
    ) {
        return "Please select a valid time slot.";
    }

    // Validate date
    if (
        typeof date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        date.startsWith("0000") ||
        Number.isNaN(Date.parse(date)) ||
        new Date(date).toISOString().slice(0, 10) !== date
    ) {
        return "Please select a valid date.";
    }

    // Today's date in Indian timezone
    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

    if (date > today) {
        return "Date cannot be in the future.";
    }

    return null;
};