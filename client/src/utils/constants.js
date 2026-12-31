export const slots = [
    { value: "morning", label: "Morning (fasting)" },
    { value: "after_breakfast", label: "After breakfast" },
    { value: "after_lunch", label: "After lunch" },
    { value: "after_dinner", label: "After dinner" }
];

export const getToday = () => {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());
};