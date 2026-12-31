import { Pencil, Trash2 } from "lucide-react";
import { slots } from "../utils/constants.js";

export default function ReadingList({
    readings = [],
    onEdit,
    onDelete,
    saving
}) {

    return (
        <div className="panel">

            <div className="panel-header">
                <h2>Daily readings</h2>
                <span>{readings.length}/4 recorded</span>
            </div>

            {slots.map((slot) => {
                const reading = readings.find(
                    (item) => item.slot === slot.value
                );

                return (
                    <div className="reading-row" key={slot.value}>

                        <div>
                            <strong>{slot.label}</strong>
                            <p>
                                {reading
                                    ? `${reading.value} mg/dl`
                                    : "Not recorded"}
                            </p>
                        </div>

                        {reading && (
                            <div className="reading-actions">

                                <button
                                    className="edit-button"
                                    aria-label={`Edit ${slot.label}`}
                                    onClick={() => onEdit(reading)}
                                    disabled={saving}
                                >
                                    <Pencil size={16} />
                                </button>

                                <button
                                    className="delete-button"
                                    aria-label={`Delete ${slot.label}`}
                                    onClick={() => onDelete(reading.id)}
                                    disabled={saving}
                                >
                                    <Trash2 size={16} />
                                </button>

                            </div>
                        )}

                    </div>
                );
            })}

            {readings.length === 0 && (
                <p>No readings recorded for this date.</p>
            )}

        </div>
    );
}