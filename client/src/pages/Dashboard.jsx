import { useEffect, useState } from "react";

import Navbar from "../components/Navbar.jsx";
import ReportCard from "../components/ReportCard.jsx";
import ReadingForm from "../components/ReadingForm.jsx";
import ReadingList from "../components/ReadingList.jsx";

import axiosInstance from "../lib/axios.js";
import { getToday } from "../utils/constants.js";

export default function Dashboard({ user, setUser }) {

    const [selectedDate, setSelectedDate] = useState(getToday());

    const [reports, setReports] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [formError, setFormError] = useState("");
    const [success, setSuccess] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [refresh, setRefresh] = useState(0);

    const [form, setForm] = useState({
        date: getToday(),
        slot: "",
        value: ""
    });

    // 1. Fetch reports
    useEffect(() => {
        const controller = new AbortController();

        const fetchReports = async () => {
            setLoading(true);
            setReports(null);
            setError("");

            try {
                const res = await axiosInstance.get("/reports", {
                    params: { date: selectedDate },
                    signal: controller.signal
                });

                setReports(res.data);

            } catch (error) {
                if (controller.signal.aborted) return;

                if (error.response?.status === 401) {
                    setUser(null);
                    return;
                }

                setError(
                    error.response?.data?.message ||
                    "Failed to fetch reports"
                );

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchReports();

        return () => controller.abort();

    }, [selectedDate, refresh, setUser]);

    // 2. Reset form
    const resetForm = () => {
        setEditingId(null);
        setFormError("");

        setForm({
            date: selectedDate,
            slot: "",
            value: ""
        });
    };

    // 3. Change selected date
    const handleDateChange = (e) => {
        const date = e.target.value;

        if (!date || date > getToday()) return;

        setSelectedDate(date);
        setEditingId(null);
        setSuccess("");
        setFormError("");

        setForm({
            date,
            slot: "",
            value: ""
        });
    };

    // 4. Add or update reading
    const handleSave = async (e) => {
        e.preventDefault();

        setFormError("");
        setSuccess("");

        if (!form.value.trim()) {
            setFormError("Please enter a glucose value.");
            return;
        }

        const value = Number(form.value);

        if (
            !Number.isInteger(value) ||
            value < 40 ||
            value > 600
        ) {
            setFormError(
                "Value must be a whole number between 40 and 600 mg/dl."
            );
            return;
        }

        if (!form.date) {
            setFormError("Please select a date.");
            return;
        }

        if (form.date > getToday()) {
            setFormError("Date cannot be in the future.");
            return;
        }

        if (!form.slot) {
            setFormError("Please select a time slot.");
            return;
        }

        setSaving(true);

        try {
            const data = {
                ...form,
                value
            };

            if (editingId) {
                await axiosInstance.put(
                    `/readings/${editingId}`,
                    data
                );

                setSuccess("Reading updated successfully.");

            } else {
                await axiosInstance.post("/readings", data);

                setSuccess("Reading added successfully.");
            }

            setSelectedDate(form.date);
            setEditingId(null);

            setForm({
                date: form.date,
                slot: "",
                value: ""
            });

            // Refresh all three reports
            setRefresh((previous) => previous + 1);

        } catch (error) {
            if (error.response?.status === 401) {
                setUser(null);
                return;
            }

            setFormError(
                error.response?.data?.message ||
                "Failed to save reading."
            );

        } finally {
            setSaving(false);
        }
    };

    // 5. Populate the form for editing
    const handleEdit = (reading) => {

        setEditingId(reading.id);

        setForm({
            date: reading.date,
            slot: reading.slot,
            value: String(reading.value)
        });

        setFormError("");
        setSuccess("");
    };

    // 6. Delete reading
    const handleDelete = async (id) => {

        if (!window.confirm("Delete this reading?")) return;

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            await axiosInstance.delete(`/readings/${id}`);

            setSuccess("Reading deleted successfully.");

            if (editingId === id) {
                resetForm();
            }

            setRefresh((previous) => previous + 1);

        } catch (error) {
            if (error.response?.status === 401) {
                setUser(null);
                return;
            }

            setError(
                error.response?.data?.message ||
                "Failed to delete reading."
            );

        } finally {
            setSaving(false);
        }
    };

    return (
        <div>

            <Navbar user={user} setUser={setUser} />

            <main className="dashboard">

                <div className="dashboard-header">
                    <div>
                        <h1>Glucose Dashboard</h1>
                        <p>Track your daily glucose readings</p>
                    </div>

                    <input
                        type="date"
                        aria-label="Report date"
                        value={selectedDate}
                        max={getToday()}
                        onChange={handleDateChange}
                        disabled={saving}
                    />
                </div>

                {error && <p className="error">{error}</p>}

                {success && (
                    <p className="success" role="status">
                        {success}
                    </p>
                )}

                {loading ? (
                    <p>Loading reports...</p>
                ) : reports && (
                    <div className="reports-grid">

                        <ReportCard
                            title="Daily report"
                            report={reports.daily}
                        />

                        <ReportCard
                            title="Month-to-date"
                            report={reports.monthToDate}
                        />

                        <ReportCard
                            title="Previous month"
                            report={reports.monthly}
                        />

                    </div>
                )}

                <div className="dashboard-content">

                    {!loading && reports && (
                        <ReadingList
                            readings={reports.daily.readings}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                            saving={saving}
                        />
                    )}

                    <ReadingForm
                        form={form}
                        setForm={setForm}
                        editingId={editingId}
                        onSave={handleSave}
                        onCancel={resetForm}
                        error={formError}
                        saving={saving}
                    />

                </div>

            </main>

        </div>
    );
}