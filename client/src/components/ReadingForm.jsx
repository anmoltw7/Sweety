import { slots, getToday } from "../utils/constants.js";

export default function ReadingForm({
    form,
    setForm,
    editingId,
    onSave,
    onCancel,
    error,
    saving
}) {

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    return (
        <div className="panel">
            <h2>{editingId ? "Edit reading" : "Add reading"}</h2>

            <form onSubmit={onSave} noValidate>

                <label htmlFor="date">Date</label>
                <input
                    id="date"
                    type="date"
                    name="date"
                    value={form.date}
                    max={getToday()}
                    onChange={handleChange}
                />

                <label htmlFor="slot">Time slot</label>
                <select
                    id="slot"
                    name="slot"
                    value={form.slot}
                    onChange={handleChange}
                >
                    <option value="">Select time slot</option>

                    {slots.map((slot) => (
                        <option key={slot.value} value={slot.value}>
                            {slot.label}
                        </option>
                    ))}
                </select>

                <label htmlFor="value">Glucose value (mg/dl)</label>
                <input
                    id="value"
                    type="number"
                    name="value"
                    min={40}
                    max={600}
                    step={1}
                    value={form.value}
                    placeholder="Enter glucose value"
                    onChange={handleChange}
                />

                {error && (
                    <p className="error" role="alert">
                        {error}
                    </p>
                )}

                <button disabled={saving}>
                    {saving
                        ? "Saving..."
                        : editingId
                            ? "Update reading"
                            : "Add reading"}
                </button>

                {editingId && (
                    <button
                        type="button"
                        className="cancel-button"
                        onClick={onCancel}
                        disabled={saving}
                    >
                        Cancel
                    </button>
                )}

            </form>
        </div>
    );
}