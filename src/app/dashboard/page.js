"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";

export default function DashboardPage() {
    const [products, setProducts] = useState([]);
    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const chartRef = useRef(null);
    const observerRef = useRef(null);

    useEffect(() => {
        Promise.all([
            fetch("/api/products").then((r) => r.json()),
            fetch("/api/sales").then((r) => r.json()),
        ])
            .then(([prods, sls]) => {
                setProducts(Array.isArray(prods) ? prods : []);
                setSales(Array.isArray(sls) ? sls : []);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    const runObserver = useCallback(() => {
        if (observerRef.current) observerRef.current.disconnect();
        observerRef.current = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => {
                    if (e.isIntersecting) {
                        e.target.classList.add("vis");
                        observerRef.current?.unobserve(e.target);
                    }
                });
            },
            { threshold: 0.12 }
        );
        document.querySelectorAll(".kpi").forEach((el) => {
            el.classList.remove("vis");
            observerRef.current?.observe(el);
        });
    }, []);

    // Draw revenue chart
    const drawChart = useCallback(() => {
        const canvas = chartRef.current;
        if (!canvas || sales.length === 0) return;
        const ctx = canvas.getContext("2d");
        const W = canvas.offsetWidth;
        const H = canvas.offsetHeight;
        canvas.width = W;
        canvas.height = H;

        // Build daily revenue for last 30 days
        const now = Date.now();
        const dailyRev = Array(30).fill(0);
        sales.forEach((s) => {
            const daysAgo = Math.floor((now - new Date(s.created_at).getTime()) / 86400000);
            if (daysAgo >= 0 && daysAgo < 30) {
                dailyRev[29 - daysAgo] += s.price_at_sale;
            }
        });

        const max = Math.max(...dailyRev, 1);
        const pad = 20;
        const step = (W - pad * 2) / (dailyRev.length - 1);

        // Gradient fill
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, "rgba(200,255,0,.25)");
        grad.addColorStop(1, "rgba(200,255,0,0)");

        ctx.beginPath();
        dailyRev.forEach((v, i) => {
            const x = pad + i * step;
            const y = H - pad - (v / max) * (H - pad * 2);
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
        ctx.strokeStyle = "#C8FF00";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Fill
        ctx.lineTo(pad + (dailyRev.length - 1) * step, H - pad);
        ctx.lineTo(pad, H - pad);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        // Dot on last point
        const lx = pad + (dailyRev.length - 1) * step;
        const ly = H - pad - (dailyRev[dailyRev.length - 1] / max) * (H - pad * 2);
        ctx.fillStyle = "#C8FF00";
        ctx.beginPath();
        ctx.arc(lx, ly, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#0C0C0C";
        ctx.beginPath();
        ctx.arc(lx, ly, 2, 0, Math.PI * 2);
        ctx.fill();
    }, [sales]);

    useEffect(() => {
        if (!loading) {
            setTimeout(runObserver, 100);
            setTimeout(drawChart, 200);
        }
    }, [loading, runObserver, drawChart]);

    if (loading) {
        return (
            <div className="loading-screen">
                <span className="loading-text">Loading dashboard...</span>
            </div>
        );
    }

    const totalRevenue = sales.reduce((sum, s) => sum + s.price_at_sale, 0);
    const totalOrders = sales.length;
    const lowStock = products.filter((p) => p.stock <= 5).length;
    const uniqueBrands = new Set(products.map((p) => p.brand)).size;
    const recentSales = sales.slice(0, 5);

    return (
        <div className="db-layout">
            <aside className="db-sidebar">
                <div className="db-sidebar-title">Navigation</div>
                <Link href="/dashboard" className="db-nav-item active">
                    <span className="icon">◈</span> Overview
                </Link>
                <Link href="/marketplace" className="db-nav-item">
                    <span className="icon">⊞</span> Products
                </Link>
                <Link href="/dashboard/orders" className="db-nav-item">
                    <span className="icon">📋</span> Orders
                </Link>
                <span className="db-nav-item">
                    <span className="icon">↑</span> Sales
                </span>
                <span className="db-nav-item">
                    <span className="icon">⬡</span> Inventory
                </span>
                <div className="db-sidebar-title" style={{ marginTop: 24 }}>AI Tools</div>
                <Link href="/dashboard/analytics" className="db-nav-item">
                    <span className="icon">◉</span> AI Analytics
                </Link>
                <span className="db-nav-item">
                    <span className="icon">⟳</span> Priority Report
                </span>
            </aside>
            <main className="db-main">
                <div className="db-header">
                    <div>
                        <h1 className="db-title">Seller Dashboard</h1>
                        <div className="db-sub">Overview of your sneaker business</div>
                    </div>
                    <div className="db-actions">
                        <span className="btn btn-ghost" style={{ padding: "10px 20px", fontSize: ".68rem" }}>
                            <span>Inventory</span>
                        </span>
                        <Link href="/dashboard/analytics" className="btn btn-fill" style={{ padding: "10px 20px", fontSize: ".68rem" }}>
                            <span>AI Analytics</span><i>↗</i>
                        </Link>
                    </div>
                </div>

                {/* KPIs */}
                <div className="kpi-grid">
                    <div className="kpi">
                        <div className="kpi-label">Total Revenue</div>
                        <div className="kpi-val">${totalRevenue.toLocaleString("en-US", { minimumFractionDigits: 0 })}</div>
                        <div className="kpi-delta up">↑ +12.5% this month</div>
                    </div>
                    <div className="kpi">
                        <div className="kpi-label">Total Orders</div>
                        <div className="kpi-val">{totalOrders}</div>
                        <div className="kpi-delta up">↑ +8.2% this month</div>
                    </div>
                    <div className="kpi">
                        <div className="kpi-label">Active Products</div>
                        <div className="kpi-val">{products.length}</div>
                        <div className="kpi-delta" style={{ color: "var(--ink3)" }}>Across {uniqueBrands} brands</div>
                    </div>
                    <div className="kpi">
                        <div className="kpi-label">Low Stock Alerts</div>
                        <div className="kpi-val">{lowStock}</div>
                        <div className={`kpi-delta ${lowStock > 0 ? "warn" : ""}`}>
                            {lowStock > 0 ? "↓ Needs attention" : "✓ All stocked"}
                        </div>
                    </div>
                </div>

                {/* Revenue Chart */}
                <div className="chart-wrap">
                    <div className="chart-head">
                        <div className="chart-title">Revenue — Last 30 Days</div>
                        <div
                            style={{
                                fontFamily: "var(--ff-m)",
                                fontSize: ".62rem",
                                letterSpacing: ".1em",
                                textTransform: "uppercase",
                                color: "var(--ink3)",
                            }}
                        >
                            ${totalRevenue.toLocaleString()} Total
                        </div>
                    </div>
                    <div className="chart-canvas-wrap">
                        <canvas ref={chartRef} className="chart" />
                    </div>
                </div>

                {/* Recent Sales Table */}
                <div className="db-table-wrap">
                    <div className="db-table-head">
                        <div className="db-table-title">Recent Sales</div>
                        <span
                            style={{
                                fontFamily: "var(--ff-m)",
                                fontSize: ".62rem",
                                letterSpacing: ".1em",
                                textTransform: "uppercase",
                                color: "var(--ink3)",
                                textDecoration: "none",
                            }}
                        >
                            {sales.length} total →
                        </span>
                    </div>
                    <table className="db-table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Qty</th>
                                <th>Revenue</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentSales.map((sale) => (
                                <tr key={sale.id}>
                                    <td className="td-name">
                                        <div className="td-thumb">👟</div>
                                        <div>
                                            <div>{sale.product_name}</div>
                                            <div className="td-brand">{sale.brand}</div>
                                        </div>
                                    </td>
                                    <td>{sale.quantity}</td>
                                    <td className="td-rev">${sale.price_at_sale}</td>
                                    <td className="td-date">
                                        {new Date(sale.created_at).toLocaleDateString("en-US", {
                                            month: "short",
                                            day: "numeric",
                                        })}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Quick Actions */}
                <div className="qa-grid">
                    <Link href="/marketplace" className="qa-item">
                        <div className="qa-icon">+</div>
                        <div>
                            <div className="qa-title">Add New Product</div>
                            <div className="qa-desc">List a sneaker for sale</div>
                        </div>
                    </Link>
                    <span className="qa-item">
                        <div className="qa-icon">⬡</div>
                        <div>
                            <div className="qa-title">Manage Inventory</div>
                            <div className="qa-desc">Update stock levels</div>
                        </div>
                    </span>
                    <Link href="/dashboard/analytics" className="qa-item">
                        <div className="qa-icon">◉</div>
                        <div>
                            <div className="qa-title">AI Priority Report</div>
                            <div className="qa-desc">Smart inventory insights</div>
                        </div>
                    </Link>
                    <span className="qa-item">
                        <div className="qa-icon">↓</div>
                        <div>
                            <div className="qa-title">Export Data</div>
                            <div className="qa-desc">Download sales CSV</div>
                        </div>
                    </span>
                </div>
            </main>
        </div>
    );
}
