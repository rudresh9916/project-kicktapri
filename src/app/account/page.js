"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Footer from "@/components/Footer";

const STATUS_COLORS = {
    pending: { bg: "rgba(255, 204, 0, .1)", border: "rgba(255, 204, 0, .3)", color: "#B8860B" },
    confirmed: { bg: "rgba(0, 122, 255, .08)", border: "rgba(0, 122, 255, .25)", color: "#0055CC" },
    shipped: { bg: "rgba(142, 68, 173, .08)", border: "rgba(142, 68, 173, .25)", color: "#7D3C98" },
    delivered: { bg: "rgba(39, 174, 96, .08)", border: "rgba(39, 174, 96, .25)", color: "#1A7A48" },
};

export default function AccountPage() {
    const [user, setUser] = useState(null);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            fetch("/api/auth/me").then((r) => (r.ok ? r.json() : null)),
            fetch("/api/orders").then((r) => (r.ok ? r.json() : [])),
        ])
            .then(([me, ordersData]) => {
                setUser(me?.user || null);
                setOrders(Array.isArray(ordersData) ? ordersData : []);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="loading-screen">
                <span className="loading-text">Loading account...</span>
            </div>
        );
    }

    return (
        <div>
            <div className="account-wrap">
                <h1 className="account-title">My Account</h1>

                {/* Profile Card */}
                {user && (
                    <div className="account-profile">
                        <div className="account-avatar">{(user.name || user.email)[0].toUpperCase()}</div>
                        <div className="account-profile-info">
                            <div className="account-name">{user.name || "—"}</div>
                            <div className="account-email">{user.email}</div>
                            <div className="account-role-badge">{user.role}</div>
                        </div>
                    </div>
                )}

                {/* Order History */}
                <div className="account-section">
                    <div className="account-section-title">Order History</div>

                    {orders.length === 0 ? (
                        <div className="account-empty">
                            <div className="account-empty-icon">📦</div>
                            <div className="account-empty-text">No orders yet</div>
                            <Link href="/marketplace" className="btn btn-fill" style={{ marginTop: 16 }}>
                                <span>Start Shopping</span><i>→</i>
                            </Link>
                        </div>
                    ) : (
                        <div className="account-orders-table-wrap">
                            <table className="db-table account-orders-table">
                                <thead>
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Date</th>
                                        <th>Items</th>
                                        <th>Total</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map((order) => {
                                        const statusStyle = STATUS_COLORS[order.status] || STATUS_COLORS.pending;
                                        return (
                                            <tr key={order.id}>
                                                <td className="td-order-id">#{order.id}</td>
                                                <td className="td-date">
                                                    {new Date(order.created_at).toLocaleDateString("en-IN", {
                                                        day: "numeric",
                                                        month: "short",
                                                        year: "numeric",
                                                    })}
                                                </td>
                                                <td>{order.items_count} item{order.items_count !== 1 ? "s" : ""}</td>
                                                <td className="td-rev">${order.total_amount.toFixed(0)}</td>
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
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
            <Footer />
        </div>
    );
}
