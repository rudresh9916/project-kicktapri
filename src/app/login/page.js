"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
    const router = useRouter();
    const [form, setForm] = useState({ email: "", password: "" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    function onChange(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
        setError("");
    }

    async function onSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Login failed");
                setLoading(false);
                return;
            }

            // Redirect based on role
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
                    <h1 className="auth-title">Welcome Back</h1>
                    <p className="auth-subtitle">Sign in to your KICKTAPRI account</p>
                </div>

                {error && <div className="auth-error">{error}</div>}

                <form onSubmit={onSubmit} className="auth-form">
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
                            autoFocus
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
                            placeholder="Enter your password"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="auth-btn"
                        disabled={loading}
                    >
                        <span>{loading ? "Signing in…" : "Sign In"}</span>
                    </button>
                </form>

                <div className="auth-footer">
                    Don&apos;t have an account?{" "}
                    <Link href="/signup" className="auth-link">Create one</Link>
                </div>

                <div className="auth-demo">
                    <div className="auth-demo-label">Demo Accounts</div>
                    <div className="auth-demo-row">
                        <span className="auth-demo-role">Seller</span>
                        <span>seller@kicktapri.com / seller123</span>
                    </div>
                    <div className="auth-demo-row">
                        <span className="auth-demo-role">Customer</span>
                        <span>customer@kicktapri.com / customer123</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
