"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function InventoryPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sortField, setSortField] = useState("name");
    const [sortDir, setSortDir] = useState("asc");

    useEffect(() => {
        fetch("/api/products")
            .then((r) => r.json())
            .then((data) => {
                setProducts(data);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    const handleSort = (field) => {
        if (sortField === field) {
            setSortDir(sortDir === "asc" ? "desc" : "asc");
        } else {
            setSortField(field);
            setSortDir("asc");
        }
    };

    const sorted = [...products].sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];
        if (typeof valA === "string") {
            valA = valA.toLowerCase();
            valB = valB.toLowerCase();
        }
        if (valA < valB) return sortDir === "asc" ? -1 : 1;
        if (valA > valB) return sortDir === "asc" ? 1 : -1;
        return 0;
    });

    const getStockBadge = (stock) => {
        if (stock === 0) return <span className="badge badge-red">Out of Stock</span>;
        if (stock <= 5) return <span className="badge badge-orange">Low Stock</span>;
        if (stock <= 15) return <span className="badge badge-blue">Moderate</span>;
        return <span className="badge badge-green">In Stock</span>;
    };

    const SortIcon = ({ field }) => (
        <span style={{ opacity: sortField === field ? 1 : 0.3, marginLeft: 4, fontSize: "0.688rem" }}>
            {sortField === field && sortDir === "desc" ? "▼" : "▲"}
        </span>
    );

    return (
        <div style={{ padding: "48px 0 80px", background: "var(--gray-50)", minHeight: "100vh" }}>
            <div className="container">
                {/* Breadcrumb */}
                <div style={{ marginBottom: 24, display: "flex", alignItems: "center", gap: 8 }}>
                    <Link href="/dashboard" style={{ fontSize: "0.875rem", color: "var(--blue-accent)", textDecoration: "none" }}>
                        Dashboard
                    </Link>
                    <span style={{ color: "var(--gray-300)" }}>/</span>
                    <span style={{ fontSize: "0.875rem", color: "var(--gray-500)" }}>Inventory</span>
                </div>

                {/* Header */}
                <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-end",
                    marginBottom: 24,
                    flexWrap: "wrap",
                    gap: 16,
                }}>
                    <div>
                        <h1 style={{ fontSize: "2rem", marginBottom: 4 }}>Inventory Management</h1>
                        <p style={{ fontSize: "0.938rem", color: "var(--gray-500)" }}>
                            {products.length} products · {products.filter(p => p.stock <= 5).length} need attention
                        </p>
                    </div>
                    <Link href="/dashboard/add-product" className="btn btn-primary" style={{ fontSize: "0.813rem", padding: "10px 18px" }}>
                        + Add Product
                    </Link>
                </div>

                {/* Summary Cards */}
                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                    gap: 12,
                    marginBottom: 24,
                }}>
                    <div className="stat-card" style={{ padding: 18 }}>
                        <span className="stat-label" style={{ fontSize: "0.75rem" }}>Total Products</span>
                        <span className="stat-value" style={{ fontSize: "1.5rem" }}>{products.length}</span>
                    </div>
                    <div className="stat-card" style={{ padding: 18 }}>
                        <span className="stat-label" style={{ fontSize: "0.75rem" }}>Total Units</span>
                        <span className="stat-value" style={{ fontSize: "1.5rem" }}>{products.reduce((s, p) => s + p.stock, 0)}</span>
                    </div>
                    <div className="stat-card" style={{ padding: 18 }}>
                        <span className="stat-label" style={{ fontSize: "0.75rem" }}>Out of Stock</span>
                        <span className="stat-value" style={{ fontSize: "1.5rem", color: products.filter(p => p.stock === 0).length > 0 ? "var(--red)" : "inherit" }}>
                            {products.filter(p => p.stock === 0).length}
                        </span>
                    </div>
                    <div className="stat-card" style={{ padding: 18 }}>
                        <span className="stat-label" style={{ fontSize: "0.75rem" }}>Avg. Stock</span>
                        <span className="stat-value" style={{ fontSize: "1.5rem" }}>
                            {products.length ? Math.round(products.reduce((s, p) => s + p.stock, 0) / products.length) : 0}
                        </span>
                    </div>
                </div>

                {/* Table */}
                {loading ? (
                    <div style={{ textAlign: "center", padding: "60px 0", color: "var(--gray-400)" }}>Loading inventory...</div>
                ) : (
                    <div className="table-container" style={{ background: "#fff" }}>
                        <table>
                            <thead>
                                <tr>
                                    <th onClick={() => handleSort("name")} style={{ cursor: "pointer" }}>
                                        Product <SortIcon field="name" />
                                    </th>
                                    <th onClick={() => handleSort("brand")} style={{ cursor: "pointer" }}>
                                        Brand <SortIcon field="brand" />
                                    </th>
                                    <th onClick={() => handleSort("category")} style={{ cursor: "pointer" }}>
                                        Category <SortIcon field="category" />
                                    </th>
                                    <th onClick={() => handleSort("price")} style={{ cursor: "pointer" }}>
                                        Price <SortIcon field="price" />
                                    </th>
                                    <th onClick={() => handleSort("stock")} style={{ cursor: "pointer" }}>
                                        Stock <SortIcon field="stock" />
                                    </th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sorted.map((product) => (
                                    <tr key={product.id}>
                                        <td>
                                            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                                <div style={{
                                                    width: 40,
                                                    height: 40,
                                                    borderRadius: 8,
                                                    background: "var(--gray-50)",
                                                    overflow: "hidden",
                                                    flexShrink: 0,
                                                }}>
                                                    {product.image_url && (
                                                        <img src={product.image_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                                                    )}
                                                </div>
                                                <span style={{ fontWeight: 500 }}>{product.name}</span>
                                            </div>
                                        </td>
                                        <td>{product.brand}</td>
                                        <td>
                                            <span className="badge badge-blue" style={{ fontSize: "0.688rem" }}>{product.category}</span>
                                        </td>
                                        <td style={{ fontWeight: 600 }}>${product.price}</td>
                                        <td>
                                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                                <span style={{ fontWeight: 600 }}>{product.stock}</span>
                                                {/* Mini stock bar */}
                                                <div style={{
                                                    width: 48,
                                                    height: 4,
                                                    background: "var(--gray-100)",
                                                    borderRadius: 2,
                                                    overflow: "hidden",
                                                }}>
                                                    <div style={{
                                                        height: "100%",
                                                        width: `${Math.min(100, (product.stock / 60) * 100)}%`,
                                                        background: product.stock <= 5 ? "var(--red)" : product.stock <= 15 ? "var(--orange)" : "var(--green)",
                                                        borderRadius: 2,
                                                    }} />
                                                </div>
                                            </div>
                                        </td>
                                        <td>{getStockBadge(product.stock)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
