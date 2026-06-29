"use client";
import { useState, useEffect } from "react";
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

export default function WishlistPage() {
    const [wishlist, setWishlist] = useState([]);

    useEffect(() => {
        loadWishlist();
        const handler = () => loadWishlist();
        window.addEventListener("storage", handler);
        return () => window.removeEventListener("storage", handler);
    }, []);

    function loadWishlist() {
        const data = JSON.parse(localStorage.getItem("kicktapri_wishlist") || "[]");
        setWishlist(data);
    }

    function removeFromWishlist(id) {
        const updated = wishlist.filter((w) => w.id !== id);
        localStorage.setItem("kicktapri_wishlist", JSON.stringify(updated));
        setWishlist(updated);
        window.dispatchEvent(new Event("storage"));
    }

    if (wishlist.length === 0) {
        return (
            <div>
                <div className="wl-wrap">
                    <div className="cart-empty">
                        <div className="cart-empty-icon">♡</div>
                        <h2 className="cart-empty-title">Your wishlist is empty</h2>
                        <p className="cart-empty-desc">Save products you love to your wishlist.</p>
                        <Link href="/marketplace" className="btn btn-fill">
                            <span>Browse Marketplace</span><i>→</i>
                        </Link>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div>
            <div className="wl-wrap">
                <div className="wl-header">
                    <h1 className="cart-title">Wishlist</h1>
                    <div className="cart-count">{wishlist.length} items saved</div>
                </div>
                <div className="pgrid-mp">
                    {wishlist.map((product) => {
                        const stockPct = Math.min(100, Math.round((product.stock / 60) * 100));
                        return (
                            <div key={product.id} className="pc vis" style={{ "--stock": `${stockPct}%` }}>
                                <Link href={`/marketplace/${product.id}`} className="pc-link-wrap">
                                    <div className="pc-img">
                                        {product.image_url ? (
                                            <img
                                                src={product.image_url}
                                                alt={product.name}
                                                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                            />
                                        ) : (
                                            <ShoeIcon />
                                        )}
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
                                    className="wl-remove-btn"
                                    onClick={() => removeFromWishlist(product.id)}
                                    title="Remove from wishlist"
                                >
                                    ✕
                                </button>
                                <div className="pc-stock">
                                    <div className="pc-stock-fill" style={{ width: `${stockPct}%` }} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
            <Footer />
        </div>
    );
}
