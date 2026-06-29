"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Footer from "@/components/Footer";

function ShoeIcon({ accent = "#C8FF00" }) {
    return (
        <svg viewBox="0 0 300 180" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="150" cy="165" rx="95" ry="11" fill="rgba(0,0,0,0.07)" />
            <path d="M55 135 Q55 150 80 154 L234 154 Q258 154 258 138 L258 128 Q258 115 234 111 L80 111 Q55 111 55 124 Z" fill="#111" />
            <path d="M62 115 L234 111 L242 127 L62 130 Z" fill="#E0E0E0" />
            <rect x="182" y="118" width="54" height="9" rx="4" fill={`${accent}88`} stroke={accent} strokeWidth="1" />
            <path d="M80 111 Q64 82 92 52 L172 36 Q214 28 238 52 Q258 73 255 111 Z" fill="#F0EDE6" />
            <path d="M108 83 Q136 62 192 68 Q216 72 240 84" stroke={accent} strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M80 111 Q62 92 65 70 Q73 47 92 37" fill="#E8E4DC" stroke="#CCC8BE" strokeWidth="1" />
            <line x1="112" y1="58" x2="188" y2="45" stroke="#222" strokeWidth="1.4" strokeLinecap="round" />
            <line x1="113" y1="70" x2="187" y2="58" stroke="#222" strokeWidth="1.4" strokeLinecap="round" />
            <line x1="115" y1="82" x2="188" y2="72" stroke="#222" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M228 52 L232 26 L240 28 L237 54 Z" fill={accent} />
        </svg>
    );
}

export default function MarketplacePage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("All");
    const [sortBy, setSortBy] = useState("price-low");
    const [wishlist, setWishlist] = useState([]);
    const observerRef = useRef(null);

    useEffect(() => {
        fetch("/api/products")
            .then((r) => r.json())
            .then((data) => {
                setProducts(Array.isArray(data) ? data : []);
                setLoading(false);
            })
            .catch(() => setLoading(false));
        // Load wishlist
        const wl = JSON.parse(localStorage.getItem("kicktapri_wishlist") || "[]");
        setWishlist(wl);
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
        document.querySelectorAll(".pc").forEach((el) => {
            el.classList.remove("vis");
            observerRef.current?.observe(el);
        });
    }, []);

    useEffect(() => {
        if (!loading) setTimeout(runObserver, 100);
    }, [loading, filter, sortBy, runObserver]);

    function getSessionId() {
        let sid = localStorage.getItem("kicktapri_session");
        if (!sid) {
            sid = "sess_" + Math.random().toString(36).substring(2, 15);
            localStorage.setItem("kicktapri_session", sid);
        }
        return sid;
    }

    function toggleWishlist(e, product) {
        e.preventDefault();
        e.stopPropagation();
        const wl = JSON.parse(localStorage.getItem("kicktapri_wishlist") || "[]");
        const exists = wl.some((w) => w.id === product.id);
        let updated;
        if (exists) {
            updated = wl.filter((w) => w.id !== product.id);
        } else {
            updated = [...wl, {
                id: product.id,
                name: product.name,
                brand: product.brand,
                price: product.price,
                image_url: product.image_url,
                stock: product.stock,
                category: product.category,
            }];
            // Track wishlist event
            fetch("/api/events", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ product_id: product.id, event_type: "wishlist", session_id: getSessionId() }),
            }).catch(() => {});
        }
        localStorage.setItem("kicktapri_wishlist", JSON.stringify(updated));
        setWishlist(updated);
        window.dispatchEvent(new Event("storage"));
    }

    function addToCart(e, product) {
        e.preventDefault();
        e.stopPropagation();
        const cart = JSON.parse(localStorage.getItem("kicktapri_cart") || "[]");
        const existing = cart.find((c) => c.id === product.id && c.size === "UK 9");
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                brand: product.brand,
                price: product.price,
                image_url: product.image_url,
                size: "UK 9", // default size from marketplace
                quantity: 1,
            });
        }
        localStorage.setItem("kicktapri_cart", JSON.stringify(cart));
        window.dispatchEvent(new Event("storage"));
        // Track cart event
        fetch("/api/events", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ product_id: product.id, event_type: "cart", session_id: getSessionId() }),
        }).catch(() => {});
    }

    function trackView(productId) {
        fetch("/api/events", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ product_id: productId, event_type: "view", session_id: getSessionId() }),
        }).catch(() => {});
    }

    // Get unique brands for filter pills
    const brands = [...new Set(products.map((p) => p.brand))];

    // Filter
    let filtered = [...products];
    if (filter !== "All") {
        if (filter === "Under $100") {
            filtered = filtered.filter((p) => p.price < 100);
        } else if (filter === "Under $200") {
            filtered = filtered.filter((p) => p.price < 200);
        } else {
            filtered = filtered.filter((p) => p.brand === filter);
        }
    }

    // Sort
    filtered.sort((a, b) => {
        if (sortBy === "price-low") return a.price - b.price;
        if (sortBy === "price-high") return b.price - a.price;
        if (sortBy === "newest") return b.id - a.id;
        return a.name.localeCompare(b.name);
    });

    const getBadge = (p) => {
        if (p.stock <= 5) return { label: "Rare", cls: "rare" };
        if (p.stock <= 15) return { label: "🔥 Hot", cls: "hot" };
        const isNew = products.indexOf(p) >= products.length - 2;
        if (isNew) return { label: "New", cls: "new" };
        return null;
    };

    return (
        <div>
            <div className="mp-hero">
                <div>
                    <div className="sec-tag">{filtered.length} Premium Sneakers Available</div>
                    <h1 className="sec-h2" style={{ fontSize: "clamp(3rem,5vw,5rem)" }}>
                        Market<br />place
                    </h1>
                </div>
                <div style={{ textAlign: "right" }}>
                    <div
                        style={{
                            fontFamily: "var(--ff-m)",
                            fontSize: ".62rem",
                            letterSpacing: ".12em",
                            textTransform: "uppercase",
                            color: "var(--ink3)",
                            marginBottom: 6,
                        }}
                    >
                        Sort by
                    </div>
                    <select
                        className="filter-pill"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        style={{ cursor: "none" }}
                    >
                        <option value="price-low">Price: Low to High</option>
                        <option value="price-high">Price: High to Low</option>
                        <option value="newest">Newest First</option>
                        <option value="name">Name A-Z</option>
                    </select>
                </div>
            </div>
            <div className="mp-filters">
                {["All", ...brands, "Under $100", "Under $200"].map((f) => (
                    <button
                        key={f}
                        className={`filter-pill ${filter === f ? "active" : ""}`}
                        onClick={() => setFilter(f)}
                    >
                        {f}
                    </button>
                ))}
            </div>
            <div className="mp-grid">
                {loading ? (
                    <div className="loading-screen" style={{ padding: "80px 0" }}>
                        <span className="loading-text">Loading sneakers...</span>
                    </div>
                ) : (
                    <div className="pgrid-mp">
                        {filtered.map((product, i) => {
                            const badge = getBadge(product);
                            const stockPct = Math.min(100, Math.round((product.stock / 60) * 100));
                            const isWished = wishlist.some((w) => w.id === product.id);
                            return (
                                <div
                                    key={product.id}
                                    className="pc"
                                    style={{ transitionDelay: `${i * 0.07}s`, "--stock": `${stockPct}%` }}
                                >
                                    <Link
                                        href={`/marketplace/${product.id}`}
                                        className="pc-link-wrap"
                                        onClick={() => trackView(product.id)}
                                    >
                                        <div className="pc-img">
                                            {badge && <div className={`pc-badge ${badge.cls}`}>{badge.label}</div>}
                                            {product.image_url ? (
                                                <img
                                                    src={product.image_url}
                                                    alt={product.name}
                                                    onError={(e) => { e.target.style.display = "none"; e.target.nextSibling.style.display = "block"; }}
                                                />
                                            ) : null}
                                            <div style={{ display: product.image_url ? "none" : "block" }}>
                                                <ShoeIcon />
                                            </div>
                                        </div>
                                        <div className="pc-body">
                                            <div>
                                                <div className="pc-brand">{product.brand}</div>
                                                <div className="pc-name">{product.name}</div>
                                            </div>
                                            <div className="pc-price">
                                                <small>From</small>${product.price}
                                            </div>
                                        </div>
                                    </Link>
                                    <button
                                        className={`pc-heart ${isWished ? "active" : ""}`}
                                        onClick={(e) => toggleWishlist(e, product)}
                                        title={isWished ? "Remove from wishlist" : "Add to wishlist"}
                                    >
                                        {isWished ? "♥" : "♡"}
                                    </button>
                                    <button
                                        className="pc-add"
                                        onClick={(e) => addToCart(e, product)}
                                        title="Add to cart"
                                    >
                                        +
                                    </button>
                                    <div className="pc-stock">
                                        <div className="pc-stock-fill" />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
            <Footer />
        </div>
    );
}
