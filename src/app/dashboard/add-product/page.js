"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AddProductPage() {
    const router = useRouter();
    const [form, setForm] = useState({
        name: "",
        brand: "",
        price: "",
        stock: "",
        image_url: "",
        category: "Sneakers",
    });
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError("");

        try {
            const res = await fetch("/api/products", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Failed to add product");
            }

            setSuccess(true);
            setForm({ name: "", brand: "", price: "", stock: "", image_url: "", category: "Sneakers" });
            setTimeout(() => router.push("/marketplace"), 1000);
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div style={{ padding: "48px 0 80px", background: "var(--gray-50)", minHeight: "100vh" }}>
            <div className="container" style={{ maxWidth: 640 }}>
                {/* Breadcrumb */}
                <div style={{ marginBottom: 24, display: "flex", alignItems: "center", gap: 8 }}>
                    <Link href="/dashboard" style={{ fontSize: "0.875rem", color: "var(--blue-accent)", textDecoration: "none" }}>
                        Dashboard
                    </Link>
                    <span style={{ color: "var(--gray-300)" }}>/</span>
                    <span style={{ fontSize: "0.875rem", color: "var(--gray-500)" }}>Add Product</span>
                </div>

                <h1 style={{ fontSize: "2rem", marginBottom: 8 }}>Add New Sneaker</h1>
                <p style={{ color: "var(--gray-500)", marginBottom: 32, fontSize: "0.938rem" }}>
                    Fill in the details to list a new product on the marketplace.
                </p>

                {/* Success Message */}
                {success && (
                    <div style={{
                        padding: "14px 20px",
                        background: "#e8f8ee",
                        color: "#1a7f37",
                        borderRadius: "var(--radius-md)",
                        marginBottom: 24,
                        fontSize: "0.875rem",
                        fontWeight: 500,
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                    }}>
                        ✓ Product added successfully!
                    </div>
                )}

                {/* Error Message */}
                {error && (
                    <div style={{
                        padding: "14px 20px",
                        background: "#ffeaea",
                        color: "#d1242f",
                        borderRadius: "var(--radius-md)",
                        marginBottom: 24,
                        fontSize: "0.875rem",
                        fontWeight: 500,
                    }}>
                        {error}
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} style={{
                    background: "#fff",
                    borderRadius: "var(--radius-lg)",
                    border: "1px solid var(--gray-200)",
                    padding: 32,
                }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                        <div style={{ gridColumn: "1 / -1" }}>
                            <label className="label">Product Name *</label>
                            <input
                                className="input"
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="e.g. Air Max 90"
                                required
                            />
                        </div>

                        <div>
                            <label className="label">Brand</label>
                            <input
                                className="input"
                                type="text"
                                name="brand"
                                value={form.brand}
                                onChange={handleChange}
                                placeholder="e.g. Nike"
                            />
                        </div>

                        <div>
                            <label className="label">Category</label>
                            <select
                                className="input"
                                name="category"
                                value={form.category}
                                onChange={handleChange}
                            >
                                <option value="Sneakers">Sneakers</option>
                                <option value="Running">Running</option>
                                <option value="Basketball">Basketball</option>
                                <option value="Lifestyle">Lifestyle</option>
                                <option value="Classic">Classic</option>
                            </select>
                        </div>

                        <div>
                            <label className="label">Price ($) *</label>
                            <input
                                className="input"
                                type="number"
                                name="price"
                                value={form.price}
                                onChange={handleChange}
                                placeholder="0.00"
                                min="0"
                                step="0.01"
                                required
                            />
                        </div>

                        <div>
                            <label className="label">Stock Quantity</label>
                            <input
                                className="input"
                                type="number"
                                name="stock"
                                value={form.stock}
                                onChange={handleChange}
                                placeholder="0"
                                min="0"
                            />
                        </div>

                        <div style={{ gridColumn: "1 / -1" }}>
                            <label className="label">Image URL</label>
                            <input
                                className="input"
                                type="url"
                                name="image_url"
                                value={form.image_url}
                                onChange={handleChange}
                                placeholder="https://example.com/sneaker.jpg"
                            />
                        </div>
                    </div>

                    {/* Preview */}
                    {form.name && (
                        <div style={{
                            marginTop: 24,
                            padding: 16,
                            background: "var(--gray-50)",
                            borderRadius: "var(--radius-md)",
                            display: "flex",
                            alignItems: "center",
                            gap: 16,
                        }}>
                            {form.image_url && (
                                <img
                                    src={form.image_url}
                                    alt="Preview"
                                    style={{
                                        width: 56,
                                        height: 56,
                                        objectFit: "cover",
                                        borderRadius: 8,
                                    }}
                                />
                            )}
                            <div>
                                <div style={{ fontWeight: 600, fontSize: "0.938rem" }}>{form.name}</div>
                                <div style={{ fontSize: "0.813rem", color: "var(--gray-500)" }}>
                                    {form.brand || "Unknown"} · ${form.price || "0"} · {form.stock || 0} in stock
                                </div>
                            </div>
                        </div>
                    )}

                    <div style={{ marginTop: 28, display: "flex", gap: 12 }}>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={submitting}
                            style={{ flex: 1, padding: "14px 24px", opacity: submitting ? 0.6 : 1 }}
                        >
                            {submitting ? "Adding..." : "Add Product"}
                        </button>
                        <Link href="/dashboard" className="btn btn-secondary" style={{ padding: "14px 24px" }}>
                            Cancel
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
