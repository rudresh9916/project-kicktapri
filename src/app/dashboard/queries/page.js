"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function DashboardQueriesPage() {
    const [queries, setQueries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [replyingTo, setReplyingTo] = useState(null);
    const [replyText, setReplyText] = useState("");
    const [sending, setSending] = useState(false);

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

    async function handleReply(queryId) {
        if (!replyText.trim()) return;
        setSending(true);

        try {
            const res = await fetch(`/api/queries/${queryId}/reply`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ reply: replyText }),
            });

            if (res.ok) {
                setReplyingTo(null);
                setReplyText("");
                fetchQueries();
            }
        } catch {
            // silent fail
        }
        setSending(false);
    }

    if (loading) {
        return (
            <div className="loading-screen">
                <span className="loading-text">Loading queries...</span>
            </div>
        );
    }

    const openCount = queries.filter((q) => q.status === "open").length;
    const answeredCount = queries.filter((q) => q.status === "answered").length;

    const getStatusStyle = (status) => {
        if (status === "answered") return { bg: "rgba(39,174,96,.08)", border: "rgba(39,174,96,.25)", color: "#1A7A48" };
        return { bg: "rgba(255,204,0,.1)", border: "rgba(255,204,0,.3)", color: "#B8860B" };
    };

    return (
        <div className="db-layout">
            <aside className="db-sidebar">
                <div className="db-sidebar-title">Navigation</div>
                <Link href="/dashboard" className="db-nav-item">
                    <span className="icon">◈</span> Overview
                </Link>
                <Link href="/marketplace" className="db-nav-item">
                    <span className="icon">⊞</span> Products
                </Link>
                <Link href="/dashboard/orders" className="db-nav-item">
                    <span className="icon">📋</span> Orders
                </Link>
                <Link href="/dashboard/queries" className="db-nav-item active">
                    <span className="icon">💬</span> Queries
                </Link>
                <div className="db-sidebar-title" style={{ marginTop: 24 }}>AI Tools</div>
                <Link href="/dashboard/analytics" className="db-nav-item">
                    <span className="icon">◉</span> AI Analytics
                </Link>
            </aside>

            <main className="db-main">
                <div className="db-header">
                    <div>
                        <h1 className="db-title">Customer Queries</h1>
                        <div className="db-sub">View and respond to customer support requests</div>
                    </div>
                    <div className="db-actions">
                        <Link href="/dashboard" className="btn btn-ghost" style={{ padding: "10px 20px", fontSize: ".68rem" }}>
                            <span>← Dashboard</span>
                        </Link>
                    </div>
                </div>

                {/* KPIs */}
                <div className="kpi-grid">
                    <div className="kpi vis">
                        <div className="kpi-label">Total Queries</div>
                        <div className="kpi-val">{queries.length}</div>
                    </div>
                    <div className="kpi vis">
                        <div className="kpi-label">Open</div>
                        <div className="kpi-val">{openCount}</div>
                        {openCount > 0 && <div className="kpi-delta warn">Needs reply</div>}
                    </div>
                    <div className="kpi vis">
                        <div className="kpi-label">Answered</div>
                        <div className="kpi-val">{answeredCount}</div>
                    </div>
                </div>

                {/* Queries List */}
                {queries.length === 0 ? (
                    <div className="account-empty" style={{ marginTop: 40 }}>
                        <div className="account-empty-icon">💬</div>
                        <div className="account-empty-text">No customer queries yet</div>
                    </div>
                ) : (
                    <div className="db-table-wrap">
                        <div className="db-table-head">
                            <div className="db-table-title">All Queries</div>
                            <span style={{
                                fontFamily: "var(--ff-m)",
                                fontSize: ".62rem",
                                letterSpacing: ".1em",
                                textTransform: "uppercase",
                                color: "var(--ink3)",
                            }}>
                                {queries.length} queries →
                            </span>
                        </div>
                        <table className="db-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Customer</th>
                                    <th>Subject</th>
                                    <th>Message</th>
                                    <th>Date</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {queries.map((q) => {
                                    const style = getStatusStyle(q.status);
                                    return (
                                        <tr key={q.id}>
                                            <td className="td-rank">{q.id}</td>
                                            <td className="td-name">
                                                <div>
                                                    <div>{q.customer_name || "—"}</div>
                                                    <div className="td-brand">{q.customer_email}</div>
                                                </div>
                                            </td>
                                            <td style={{ fontWeight: 600, maxWidth: 160 }}>{q.subject}</td>
                                            <td style={{ maxWidth: 220, fontSize: ".82rem", color: "var(--ink3)" }}>
                                                {q.message.length > 80 ? q.message.slice(0, 80) + "..." : q.message}
                                            </td>
                                            <td className="td-date">
                                                {new Date(q.created_at).toLocaleDateString("en-IN", {
                                                    day: "numeric",
                                                    month: "short",
                                                })}
                                            </td>
                                            <td>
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
                                            </td>
                                            <td>
                                                {q.status === "open" ? (
                                                    replyingTo === q.id ? (
                                                        <div className="query-reply-inline">
                                                            <textarea
                                                                className="auth-input query-reply-textarea"
                                                                placeholder="Type your reply..."
                                                                value={replyText}
                                                                onChange={(e) => setReplyText(e.target.value)}
                                                                rows={2}
                                                            />
                                                            <div className="query-reply-actions">
                                                                <button
                                                                    className="status-update-btn"
                                                                    onClick={() => handleReply(q.id)}
                                                                    disabled={sending}
                                                                >
                                                                    {sending ? "..." : "Send"}
                                                                </button>
                                                                <button
                                                                    className="status-update-btn"
                                                                    style={{ opacity: 0.5 }}
                                                                    onClick={() => { setReplyingTo(null); setReplyText(""); }}
                                                                >
                                                                    Cancel
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <button
                                                            className="status-update-btn"
                                                            onClick={() => { setReplyingTo(q.id); setReplyText(""); }}
                                                        >
                                                            Reply →
                                                        </button>
                                                    )
                                                ) : (
                                                    <span className="status-done" title={q.reply}>✓ Replied</span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
        </div>
    );
}
