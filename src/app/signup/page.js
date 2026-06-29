"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignupPage() {
    const router = useRouter();
    const [form, setForm] = useState({ name: "", email: "", password: "", role: "customer" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    function onChange(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
        setError("");
    }

    async function onSubmit(e) {
        e.preventDefault();
        setError("");

        if (form.password.length < 6) {
            setError("Password must be at least 6 characters");
            return;
        }

        setLoading(true);

        try {
            const res = await fetch("/api/auth/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Signup failed");
                setLoading(false);
                return;
            }

            if (data.user.role === "seller") {
                router.push("/dashboard");
            } else {
                router.push("/marketplace");
            }
        } catch {
            setError("Something went wrong. Please try again.");
            setLoading(false);
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-header">
                    <div className="auth-logo-mark">K</div>
                    <h1 className="auth-title">Join KICKTAPRI</h1>
                    <p className="auth-subtitle">Create your account</p>
                </div>

                {error && <div className="auth-error">{error}</div>}

                <form onSubmit={onSubmit} className="auth-form">
                    <div className="auth-field">
                        <label className="auth-label">Name</label>
                        <input
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={onChange}
                            className="auth-input"
                            placeholder="Your name"
                            autoFocus
                        />
                    </div>
                    <div className="auth-field">
                        <label className="auth-label">Email</label>
                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={onChange}
                            className="auth-input"
                            placeholder="you@example.com"
                            required
                        />
                    </div>
                    <div className="auth-field">
                        <label className="auth-label">Password</label>
                        <input
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={onChange}
                            className="auth-input"
                            placeholder="Min. 6 characters"
                            required
                        />
                    </div>
                    <div className="auth-field">
                        <label className="auth-label">I want to</label>
                        <div className="auth-role-selector">
                            <button
                                type="button"
                                className={`auth-role-btn ${form.role === "customer" ? "active" : ""}`}
                                onClick={() => setForm({ ...form, role: "customer" })}
                            >
                                <span className="auth-role-icon">🛒</span>
                                <span className="auth-role-text">Buy Sneakers</span>
                                <span className="auth-role-desc">Browse & purchase</span>
                            </button>
                            <button
                                type="button"
                                className={`auth-role-btn ${form.role === "seller" ? "active" : ""}`}
                                onClick={() => setForm({ ...form, role: "seller" })}
                            >
                                <span className="auth-role-icon">📦</span>
                                <span className="auth-role-text">Sell Sneakers</span>
                                <span className="auth-role-desc">List & manage inventory</span>
                            </button>
                        </div>
                    </div>
                    <button
                        type="submit"
                        className="auth-btn"
                        disabled={loading}
                    >
                        <span>{loading ? "Creating account…" : "Create Account"}</span>
                    </button>
                </form>

                <div className="auth-footer">
                    Already have an account?{" "}
                    <Link href="/login" className="auth-link">Sign in</Link>
                </div>
            </div>
        </div>
    );
}
