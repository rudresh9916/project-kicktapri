"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const [dbStatus, setDbStatus] = useState({ connected: false, count: 0 });
    const [cartCount, setCartCount] = useState(0);
    const [wishCount, setWishCount] = useState(0);
    const [user, setUser] = useState(null);        // null = loading, false = not logged in
    const [userLoaded, setUserLoaded] = useState(false);

    // ── Scroll shrink ────────────────────────────────────
    useEffect(() => {
        const onScroll = () => {
            const nav = document.getElementById("nav");
            if (nav) nav.classList.toggle("scrolled", window.scrollY > 40);
        };
        window.addEventListener("scroll", onScroll);
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    // ── DB status ────────────────────────────────────────
    useEffect(() => {
        fetch("/api/products")
            .then((r) => r.json())
            .then((data) => {
                if (Array.isArray(data)) {
                    setDbStatus({ connected: true, count: data.length });
                }
            })
            .catch(() => setDbStatus({ connected: false, count: 0 }));
    }, []);

    // ── Fetch current user ───────────────────────────────
    const fetchUser = useCallback(() => {
        fetch("/api/auth/me")
            .then((r) => {
                if (!r.ok) throw new Error();
                return r.json();
            })
            .then((data) => {
                setUser(data.user || false);
                setUserLoaded(true);
            })
            .catch(() => {
                setUser(false);
                setUserLoaded(true);
            });
    }, []);

    useEffect(() => {
        fetchUser();
    }, [fetchUser, pathname]);

    // ── Cart & Wishlist counts ───────────────────────────
    useEffect(() => {
        function updateCounts() {
            try {
                const cart = JSON.parse(localStorage.getItem("kicktapri_cart") || "[]");
                const wish = JSON.parse(localStorage.getItem("kicktapri_wishlist") || "[]");
                setCartCount(cart.reduce((s, i) => s + (i.quantity || 1), 0));
                setWishCount(wish.length);
            } catch { }
        }
        updateCounts();
        window.addEventListener("storage", updateCounts);
        const interval = setInterval(updateCounts, 1000);
        return () => {
            window.removeEventListener("storage", updateCounts);
            clearInterval(interval);
        };
    }, []);

    // ── Logout handler ───────────────────────────────────
    async function handleLogout() {
        await fetch("/api/auth/logout", { method: "POST" });
        setUser(false);
        router.push("/");
        router.refresh();
    }

    const isActive = (path) => {
        if (path === "/") return pathname === "/";
        return pathname.startsWith(path);
    };

    const isSeller = user && user.role === "seller";
    const isCustomer = user && user.role === "customer";
    const isLoggedIn = !!user;

    return (
        <nav id="nav">
            <Link href="/" className="logo">
                <div className="logo-mark">
                    <span className="logo-k">K</span>
                </div>
                <div className="logo-name">
                    KICKTAPRI <span>Premium Marketplace</span>
                </div>
            </Link>
            <ul className="nav-links">
                <li>
                    <Link href="/" className={isActive("/") && pathname === "/" ? "active" : ""}>
                        Home
                    </Link>
                </li>
                <li>
                    <Link href="/marketplace" className={isActive("/marketplace") ? "active" : ""}>
                        Marketplace
                    </Link>
                </li>
                {isSeller && (
                    <>
                        <li>
                            <Link href="/dashboard" className={pathname === "/dashboard" ? "active" : ""}>
                                Dashboard
                            </Link>
                        </li>
                        <li>
                            <Link href="/dashboard/orders" className={isActive("/dashboard/orders") ? "active" : ""}>
                                Orders
                            </Link>
                        </li>
                        <li>
                            <Link href="/dashboard/queries" className={isActive("/dashboard/queries") ? "active" : ""}>
                                Queries
                            </Link>
                        </li>
                        <li>
                            <Link href="/dashboard/analytics" className={isActive("/dashboard/analytics") ? "active" : ""}>
                                AI Analytics
                            </Link>
                        </li>
                    </>
                )}
                {isCustomer && (
                    <li>
                        <Link href="/support" className={isActive("/support") ? "active" : ""}>
                            Support
                        </Link>
                    </li>
                )}
            </ul>

            <div className="nav-right">
                {/* Wishlist & Cart — visible to logged-in users */}
                {isLoggedIn && (
                    <div className="nav-icons">
                        <Link href="/wishlist" className="nav-icon-btn" title="Wishlist">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                            </svg>
                            {wishCount > 0 && <span className="nav-icon-badge">{wishCount}</span>}
                        </Link>
                        <Link href="/cart" className="nav-icon-btn" title="Cart">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                                <line x1="3" y1="6" x2="21" y2="6" />
                                <path d="M16 10a4 4 0 01-8 0" />
                            </svg>
                            {cartCount > 0 && <span className="nav-icon-badge">{cartCount}</span>}
                        </Link>
                    </div>
                )}

                <div className="db-status-indicator">
                    <span className={`db-dot ${dbStatus.connected ? "connected" : ""}`} />
                    <span className="db-status-text">
                        {dbStatus.connected ? `DB · ${dbStatus.count}` : "DB Offline"}
                    </span>
                </div>

                {/* Auth section */}
                {userLoaded && isLoggedIn ? (
                    <div className="nav-user-section">
                        <div className="nav-user-info">
                            <span className="nav-user-email">{user.email}</span>
                            <span className="nav-user-role">{user.role}</span>
                        </div>
                        <button onClick={handleLogout} className="nav-logout-btn" title="Logout">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                <polyline points="16 17 21 12 16 7" />
                                <line x1="21" y1="12" x2="9" y2="12" />
                            </svg>
                        </button>
                    </div>
                ) : userLoaded ? (
                    <div className="nav-auth-links">
                        <Link href="/login" className="nav-auth-login">Sign In</Link>
                        <Link href="/signup" className="nav-btn">
                            <span>Sign Up</span>
                        </Link>
                    </div>
                ) : null}

                {/* Sell button — seller only */}
                {isSeller && (
                    <Link href="/dashboard/add-product" className="nav-btn">
                        <span>+ Sell Sneakers</span>
                    </Link>
                )}
            </div>
        </nav>
    );
}
