"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

const STATUS_COLORS = {
    pending: { bg: "rgba(255, 204, 0, .1)", border: "rgba(255, 204, 0, .3)", color: "#B8860B" },
    confirmed: { bg: "rgba(0, 122, 255, .08)", border: "rgba(0, 122, 255, .25)", color: "#0055CC" },
    shipped: { bg: "rgba(142, 68, 173, .08)", border: "rgba(142, 68, 173, .25)", color: "#7D3C98" },
    delivered: { bg: "rgba(39, 174, 96, .08)", border: "rgba(39, 174, 96, .25)", color: "#1A7A48" },
};

const STATUS_FLOW = ["pending", "confirmed", "shipped", "delivered"];

function getNextStatus(current) {
    const idx = STATUS_FLOW.indexOf(current);
    if (idx < 0 || idx >= STATUS_FLOW.length - 1) return null;
    return STATUS_FLOW[idx + 1];
}

export default function DashboardOrdersPage() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(null); // orderId currently updating

    useEffect(() => {
        fetchOrders();
    }, []);

    function fetchOrders() {
        fetch("/api/orders")
            .then((r) => r.json())
            .then((data) => {
                setOrders(Array.isArray(data) ? data : []);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }

    async function updateStatus(orderId, newStatus) {
        setUpdating(orderId);
        try {
            const res = await fetch(`/api/orders/${orderId}/status`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            });

            if (res.ok) {
                setOrders((prev) =>
                    prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
                );
            }
        } catch {
            // silent fail
        }
        setUpdating(null);
    }

    if (loading) {
        return (
            <div className="loading-screen">
                <span className="loading-text">Loading orders...</span>
            </div>
        );
    }

    const totalOrders = orders.length;
    const pendingCount = orders.filter((o) => o.status === "pending").length;
    const deliveredCount = orders.filter((o) => o.status === "delivered").length;
    const totalRevenue = orders.reduce((s, o) => s + o.total_amount, 0);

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
                <Link href="/dashboard/orders" className="db-nav-item active">
                    <span className="icon">📋</span> Orders
                </Link>
                <span className="db-nav-item">
                    <span className="icon">⬡</span> Inventory
                </span>
                <div className="db-sidebar-title" style={{ marginTop: 24 }}>AI Tools</div>
                <Link href="/dashboard/analytics" className="db-nav-item">
                    <span className="icon">◉</span> AI Analytics
                </Link>
            </aside>

            <main className="db-main">
                <div className="db-header">
                    <div>
                        <h1 className="db-title">Order Management</h1>
                        <div className="db-sub">View and manage customer orders</div>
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
                        <div className="kpi-label">Total Orders</div>
                        <div className="kpi-val">{totalOrders}</div>
                    </div>
                    <div className="kpi vis">
                        <div className="kpi-label">Pending</div>
                        <div className="kpi-val">{pendingCount}</div>
                        {pendingCount > 0 && <div className="kpi-delta warn">Needs attention</div>}
                    </div>
                    <div className="kpi vis">
                        <div className="kpi-label">Delivered</div>
                        <div className="kpi-val">{deliveredCount}</div>
                    </div>
                    <div className="kpi vis">
                        <div className="kpi-label">Order Revenue</div>
                        <div className="kpi-val">${totalRevenue.toLocaleString()}</div>
                    </div>
                </div>

                {/* Orders Table */}
                {orders.length === 0 ? (
                    <div className="account-empty" style={{ marginTop: 40 }}>
                        <div className="account-empty-icon">📦</div>
                        <div className="account-empty-text">No orders yet</div>
                    </div>
                ) : (
                    <div className="db-table-wrap">
                        <div className="db-table-head">
                            <div className="db-table-title">All Orders</div>
                            <span style={{
                                fontFamily: "var(--ff-m)",
                                fontSize: ".62rem",
                                letterSpacing: ".1em",
                                textTransform: "uppercase",
                                color: "var(--ink3)",
                            }}>
                                {totalOrders} orders →
                            </span>
                        </div>
                        <table className="db-table">
                            <thead>
                                <tr>
                                    <th>Order</th>
                                    <th>Customer</th>
                                    <th>Items</th>
                                    <th>Total</th>
                                    <th>Date</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((order) => {
                                    const statusStyle = STATUS_COLORS[order.status] || STATUS_COLORS.pending;
                                    const next = getNextStatus(order.status);
                                    return (
                                        <tr key={order.id}>
                                            <td className="td-order-id">#{order.id}</td>
                                            <td className="td-name">
                                                <div>
                                                    <div>{order.customer_name || "—"}</div>
                                                    <div className="td-brand">{order.customer_email}</div>
                                                </div>
                                            </td>
                                            <td>{order.items_count}</td>
                                            <td className="td-rev">${order.total_amount.toFixed(0)}</td>
                                            <td className="td-date">
                                                {new Date(order.created_at).toLocaleDateString("en-IN", {
                                                    day: "numeric",
                                                    month: "short",
                                                })}
                                            </td>
                                            <td>
                                                <span
                                                    className="status-badge"
                                                    style={{
                                                        background: statusStyle.bg,
                                                        borderColor: statusStyle.border,
                                                        color: statusStyle.color,
                                                    }}
                                                >
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td>
                                                {next ? (
                                                    <button
                                                        className="status-update-btn"
                                                        onClick={() => updateStatus(order.id, next)}
                                                        disabled={updating === order.id}
                                                    >
                                                        {updating === order.id
                                                            ? "..."
                                                            : `→ ${next.charAt(0).toUpperCase() + next.slice(1)}`}
                                                    </button>
                                                ) : (
                                                    <span className="status-done">✓ Done</span>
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
