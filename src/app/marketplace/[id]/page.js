"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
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

const SIZES = ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"];

export default function ProductDetailPage() {
    const params = useParams();
    const [product, setProduct] = useState(null);
    const [related, setRelated] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedSize, setSelectedSize] = useState(null);
    const [addedToCart, setAddedToCart] = useState(false);
    const [isWishlisted, setIsWishlisted] = useState(false);

    useEffect(() => {
        fetch("/api/products")
            .then((r) => r.json())
            .then((data) => {
                const products = Array.isArray(data) ? data : [];
                const found = products.find((p) => p.id === parseInt(params.id));
                setProduct(found || null);
                if (found) {
                    const rel = products
                        .filter((p) => p.brand === found.brand && p.id !== found.id)
                        .slice(0, 3);
                    setRelated(rel);
                    // Track view event
                    fetch("/api/events", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            product_id: found.id,
                            event_type: "view",
                            session_id: getSessionId(),
                        }),
                    }).catch(() => {});
                }
                // Check wishlist
                const wl = JSON.parse(localStorage.getItem("kicktapri_wishlist") || "[]");
                if (found && wl.some((w) => w.id === found.id)) setIsWishlisted(true);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [params.id]);

    function getSessionId() {
        let sid = localStorage.getItem("kicktapri_session");
        if (!sid) {
            sid = "sess_" + Math.random().toString(36).substring(2, 15);
            localStorage.setItem("kicktapri_session", sid);
        }
        return sid;
    }

    function addToCart() {
        if (!selectedSize) return;
        const cart = JSON.parse(localStorage.getItem("kicktapri_cart") || "[]");
        const existing = cart.find((c) => c.id === product.id && c.size === selectedSize);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                brand: product.brand,
                price: product.price,
                image_url: product.image_url,
                size: selectedSize,
                quantity: 1,
            });
        }
        localStorage.setItem("kicktapri_cart", JSON.stringify(cart));
        window.dispatchEvent(new Event("storage"));
        setAddedToCart(true);
        // Track cart event
        fetch("/api/events", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ product_id: product.id, event_type: "cart", session_id: getSessionId() }),
        }).catch(() => {});
        setTimeout(() => setAddedToCart(false), 2000);
    }

    function toggleWishlist() {
        const wl = JSON.parse(localStorage.getItem("kicktapri_wishlist") || "[]");
        if (isWishlisted) {
            const filtered = wl.filter((w) => w.id !== product.id);
            localStorage.setItem("kicktapri_wishlist", JSON.stringify(filtered));
            setIsWishlisted(false);
        } else {
            wl.push({
                id: product.id,
                name: product.name,
                brand: product.brand,
                price: product.price,
                image_url: product.image_url,
                stock: product.stock,
                category: product.category,
            });
            localStorage.setItem("kicktapri_wishlist", JSON.stringify(wl));
            setIsWishlisted(true);
            // Track wishlist event
            fetch("/api/events", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ product_id: product.id, event_type: "wishlist", session_id: getSessionId() }),
            }).catch(() => {});
        }
        window.dispatchEvent(new Event("storage"));
    }

    const getStockStatus = (stock) => {
        if (stock <= 0) return { label: "Out of Stock", cls: "out" };
        if (stock <= 10) return { label: "Low Stock", cls: "low-stock" };
        return { label: "In Stock", cls: "in-stock" };
    };

    if (loading) {
        return (
            <div className="loading-screen">
                <span className="loading-text">Loading product...</span>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="pdp-wrap">
                <div className="pdp-empty">
                    <h2>Product not found</h2>
                    <Link href="/marketplace" className="btn btn-fill"><span>Back to Marketplace</span></Link>
                </div>
            </div>
        );
    }

    const stockStatus = getStockStatus(product.stock);

    return (
        <div>
            <div className="pdp-wrap">
                <Link href="/marketplace" className="pdp-back">← Back to Marketplace</Link>
                <div className="pdp-grid">
                    <div className="pdp-image">
                        {product.image_url ? (
                            <img
                                src={product.image_url}
                                alt={product.name}
                                onError={(e) => { e.target.style.display = "none"; e.target.nextSibling.style.display = "block"; }}
                            />
                        ) : null}
                        <div style={{ display: product.image_url ? "none" : "block", width: "70%" }}>
                            <ShoeIcon />
                        </div>
                    </div>
                    <div className="pdp-info">
                        <div className="pdp-category-badge">{product.category}</div>
                        <div className="pdp-brand">{product.brand}</div>
                        <h1 className="pdp-name">{product.name}</h1>
                        <div className="pdp-price">${product.price}</div>

                        <div className={`pdp-stock-status ${stockStatus.cls}`}>
                            <span className="pdp-stock-dot"></span>
                            {stockStatus.label} {product.stock > 0 && `· ${product.stock} pairs left`}
                        </div>

                        <div className="pdp-sizes">
                            <div className="pdp-sizes-label">Select Size</div>
                            <div className="pdp-sizes-grid">
                                {SIZES.map((size) => (
                                    <button
                                        key={size}
                                        className={`pdp-size-btn ${selectedSize === size ? "active" : ""}`}
                                        onClick={() => setSelectedSize(size)}
                                    >
                                        {size}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="pdp-actions">
                            <button
                                className={`btn btn-fill pdp-cart-btn ${addedToCart ? "added" : ""}`}
                                onClick={addToCart}
                                disabled={!selectedSize || product.stock <= 0}
                            >
                                <span>{addedToCart ? "✓ Added to Cart" : product.stock <= 0 ? "Out of Stock" : "Add to Cart"}</span>
                            </button>
                            <button
                                className={`pdp-wish-btn ${isWishlisted ? "active" : ""}`}
                                onClick={toggleWishlist}
                                title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                            >
                                {isWishlisted ? "♥" : "♡"}
                            </button>
                        </div>
                    </div>
                </div>

                {related.length > 0 && (
                    <div className="pdp-related">
                        <div className="pdp-related-title">Related Products</div>
                        <div className="pdp-related-grid">
                            {related.map((p) => (
                                <Link href={`/marketplace/${p.id}`} key={p.id} className="pdp-related-card">
                                    <div className="pdp-related-img">
                                        {p.image_url ? (
                                            <img src={p.image_url} alt={p.name} />
                                        ) : (
                                            <ShoeIcon />
                                        )}
                                    </div>
                                    <div className="pdp-related-body">
                                        <div className="pc-brand">{p.brand}</div>
                                        <div className="pc-name">{p.name}</div>
                                        <div className="pc-price">${p.price}</div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </div>
            <Footer />
        </div>
    );
}
