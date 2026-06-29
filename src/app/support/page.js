"use client";
import { useState, useEffect } from "react";
import Footer from "@/components/Footer";

export default function SupportPage() {
    const [queries, setQueries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");
    const [form, setForm] = useState({ subject: "", message: "" });

    useEffect(() => {
        fetchQueries();
    }, []);

    function fetchQueries() {
        fetch("/api/queries")
            .then((r) => r.json())
            .then((data) => {
                setQueries(Array.isArray(data) ? data : []);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!form.subject.trim() || !form.message.trim()) {
            setError("Please fill in both subject and message.");
            return;
        }

        setSubmitting(true);
        try {
            const res = await fetch("/api/queries", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Failed to submit query.");
                setSubmitting(false);
                return;
            }

            setSuccess("Your query has been submitted! We'll get back to you soon.");
            setForm({ subject: "", message: "" });
            fetchQueries();
        } catch {
            setError("Something went wrong. Please try again.");
        }
        setSubmitting(false);
    }

    const getStatusStyle = (status) => {
        if (status === "answered") return { bg: "rgba(39,174,96,.08)", border: "rgba(39,174,96,.25)", color: "#1A7A48" };
        return { bg: "rgba(255,204,0,.1)", border: "rgba(255,204,0,.3)", color: "#B8860B" };
    };

    return (
        <div>
            <div className="support-wrap">
                <div className="support-header">
                    <div className="an-badge">Customer Support</div>
                    <h1 className="support-title">Need Help?</h1>
                    <p className="support-desc">
                        Submit a query and our team will respond as soon as possible.
                        You can track the status of your queries below.
                    </p>
                </div>

                {/* Submit Query Form */}
                <div className="support-form-card">
                    <div className="support-form-title">Submit a Query</div>

                    {error && <div className="auth-error" style={{ marginBottom: 16 }}>{error}</div>}
                    {success && <div className="support-success">{success}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="auth-field">
                            <label className="auth-label">Subject *</label>
                            <input
                                type="text"
                                className="auth-input"
                                placeholder="e.g. Order not received, Size exchange request"
                                value={form.subject}
                                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                                required
                            />
                        </div>
                        <div className="auth-field">
                            <label className="auth-label">Message *</label>
                            <textarea
                                className="auth-input support-textarea"
                                placeholder="Describe your issue in detail..."
                                rows={5}
                                value={form.message}
                                onChange={(e) => setForm({ ...form, message: e.target.value })}
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            className="btn btn-fill"
                            disabled={submitting}
                            style={{ marginTop: 8 }}
                        >
                            <span>{submitting ? "Submitting..." : "Submit Query"}</span>
                        </button>
                    </form>
                </div>

                {/* Previous Queries */}
                <div className="support-queries-section">
                    <div className="support-section-title">Your Queries</div>

                    {loading ? (
                        <div className="support-loading">Loading...</div>
                    ) : queries.length === 0 ? (
                        <div className="support-empty">
                            <div className="support-empty-icon">💬</div>
                            <div className="support-empty-text">No queries yet. Submit one above!</div>
                        </div>
                    ) : (
                        <div className="support-query-list">
                            {queries.map((q) => {
                                const style = getStatusStyle(q.status);
                                return (
                                    <div className="support-query-card" key={q.id}>
                                        <div className="support-query-top">
                                            <div className="support-query-subject">{q.subject}</div>
                                            <span
                                                className="status-badge"
                                                style={{
                                                    background: style.bg,
                                                    borderColor: style.border,
                                                    color: style.color,
                                                }}
                                            >
                                                {q.status}
                                            </span>
                                        </div>
                                        <div className="support-query-message">{q.message}</div>
                                        <div className="support-query-date">
                                            Submitted {new Date(q.created_at).toLocaleDateString("en-IN", {
                                                day: "numeric", month: "short", year: "numeric"
                                            })}
                                        </div>

                                        {q.status === "answered" && q.reply && (
                                            <div className="support-reply-box">
                                                <div className="support-reply-label">Seller Response</div>
                                                <div className="support-reply-text">{q.reply}</div>
                                                {q.replied_at && (
                                                    <div className="support-reply-date">
                                                        Replied {new Date(q.replied_at).toLocaleDateString("en-IN", {
                                                            day: "numeric", month: "short", year: "numeric"
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
            <Footer />
        </div>
    );
}
