"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Footer from "@/components/Footer";

export default function CartPage() {
    const router = useRouter();
    const [cart, setCart] = useState([]);

    useEffect(() => {
        loadCart();
        const handler = () => loadCart();
        window.addEventListener("storage", handler);
        return () => window.removeEventListener("storage", handler);
    }, []);

    function loadCart() {
        const data = JSON.parse(localStorage.getItem("kicktapri_cart") || "[]");
        setCart(data);
    }

    function updateQuantity(id, size, delta) {
        const updated = cart.map((item) => {
            if (item.id === id && item.size === size) {
                return { ...item, quantity: Math.max(1, item.quantity + delta) };
            }
            return item;
        });
        localStorage.setItem("kicktapri_cart", JSON.stringify(updated));
        setCart(updated);
        window.dispatchEvent(new Event("storage"));
    }

    function removeItem(id, size) {
        const updated = cart.filter((item) => !(item.id === id && item.size === size));
        localStorage.setItem("kicktapri_cart", JSON.stringify(updated));
        setCart(updated);
        window.dispatchEvent(new Event("storage"));
    }

    function clearCart() {
        localStorage.setItem("kicktapri_cart", "[]");
        setCart([]);
        window.dispatchEvent(new Event("storage"));
    }

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = cart.length > 0 ? 99 : 0;
    const total = subtotal + shipping;

    if (cart.length === 0) {
        return (
            <div>
                <div className="cart-wrap">
                    <div className="cart-empty">
                        <div className="cart-empty-icon">🛒</div>
                        <h2 className="cart-empty-title">Your cart is empty</h2>
                        <p className="cart-empty-desc">Looks like you haven't added anything yet.</p>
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
            <div className="cart-wrap">
                <div className="cart-header">
                    <div>
                        <h1 className="cart-title">Shopping Cart</h1>
                        <div className="cart-count">{cart.reduce((s, i) => s + i.quantity, 0)} items</div>
                    </div>
                    <button className="cart-clear-btn" onClick={clearCart}>Clear Cart</button>
                </div>

                <div className="cart-layout">
                    <div className="cart-items">
                        {cart.map((item, idx) => (
                            <div className="cart-item" key={`${item.id}-${item.size}-${idx}`}>
                                <div className="cart-item-img">
                                    {item.image_url ? (
                                        <img src={item.image_url} alt={item.name} />
                                    ) : (
                                        <span className="cart-item-emoji">👟</span>
                                    )}
                                </div>
                                <div className="cart-item-info">
                                    <div className="cart-item-brand">{item.brand}</div>
                                    <div className="cart-item-name">{item.name}</div>
                                    <div className="cart-item-size">Size: {item.size}</div>
                                </div>
                                <div className="cart-item-qty">
                                    <button className="qty-btn" onClick={() => updateQuantity(item.id, item.size, -1)}>−</button>
                                    <span className="qty-val">{item.quantity}</span>
                                    <button className="qty-btn" onClick={() => updateQuantity(item.id, item.size, 1)}>+</button>
                                </div>
                                <div className="cart-item-price">${(item.price * item.quantity).toFixed(0)}</div>
                                <button className="cart-item-remove" onClick={() => removeItem(item.id, item.size)}>✕</button>
                            </div>
                        ))}
                    </div>

                    <div className="cart-summary">
                        <div className="cart-summary-title">Order Summary</div>
                        <div className="cart-summary-row">
                            <span>Subtotal</span>
                            <span>${subtotal.toFixed(0)}</span>
                        </div>
                        <div className="cart-summary-row">
                            <span>Estimated Shipping</span>
                            <span>${shipping.toFixed(0)}</span>
                        </div>
                        <div className="cart-summary-divider"></div>
                        <div className="cart-summary-row cart-summary-total">
                            <span>Total</span>
                            <span>${total.toFixed(0)}</span>
                        </div>
                        <button
                            className="btn btn-fill cart-checkout-btn"
                            onClick={() => router.push("/checkout")}
                        >
                            <span>Proceed to Checkout</span><i>→</i>
                        </button>
                        <Link href="/marketplace" className="cart-continue">
                            ← Continue Shopping
                        </Link>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
}
