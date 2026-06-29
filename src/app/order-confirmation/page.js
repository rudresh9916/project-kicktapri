"use client";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Footer from "@/components/Footer";

function OrderConfirmationContent() {
    const searchParams = useSearchParams();
    const orderId = searchParams.get("id");
    const [order, setOrder] = useState(null);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!orderId) {
            setError("No order ID provided.");
            setLoading(false);
            return;
        }

        fetch(`/api/orders/${orderId}`)
            .then((r) => {
                if (!r.ok) throw new Error("Failed to load order");
                return r.json();
            })
            .then((data) => {
                setOrder(data.order);
                setItems(data.items || []);
                setLoading(false);
            })
            .catch(() => {
                setError("Could not load order details.");
                setLoading(false);
            });
    }, [orderId]);

    if (loading) {
        return (
            <div className="loading-screen">
                <span className="loading-text">Loading order...</span>
            </div>
        );
    }

    if (error || !order) {
        return (
            <div>
                <div className="confirm-wrap">
                    <div className="confirm-card">
                        <div className="confirm-error-icon">⚠️</div>
                        <h1 className="confirm-title">{error || "Order not found"}</h1>
                        <Link href="/marketplace" className="btn btn-fill" style={{ marginTop: 24 }}>
                            <span>Go to Marketplace</span><i>→</i>
                        </Link>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    const addressLines = (order.shipping_address || "").split("\n");

    return (
        <div>
            <div className="confirm-wrap">
                <div className="confirm-card">
                    <div className="confirm-success-icon">✓</div>
                    <h1 className="confirm-title">Order Confirmed!</h1>
                    <p className="confirm-subtitle">
                        Thank you for your purchase. Your order has been placed successfully.
                    </p>

                    <div className="confirm-order-id">
                        <span className="confirm-order-id-label">Order ID</span>
                        <span className="confirm-order-id-value">#{order.id}</span>
                    </div>

                    {/* Items Ordered */}
                    <div className="confirm-section">
                        <div className="confirm-section-title">Items Ordered</div>
                        <div className="confirm-items">
                            {items.map((item, idx) => (
                                <div className="confirm-item" key={idx}>
                                    <div className="confirm-item-img">
                                        {item.image_url ? (
                                            <img src={item.image_url} alt={item.product_name} />
                                        ) : (
                                            <span>👟</span>
                                        )}
                                    </div>
                                    <div className="confirm-item-info">
                                        <div className="confirm-item-name">{item.product_name}</div>
                                        <div className="confirm-item-meta">
                                            {item.brand} · Size {item.size || "—"} · Qty {item.quantity}
                                        </div>
                                    </div>
                                    <div className="confirm-item-price">
                                        ${(item.price_at_order * item.quantity).toFixed(0)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Delivery Address */}
                    <div className="confirm-section">
                        <div className="confirm-section-title">Delivery Address</div>
                        <div className="confirm-address">
                            {addressLines.map((line, i) => (
                                <div key={i}>{line}</div>
                            ))}
                        </div>
                    </div>

                    {/* Delivery Estimate */}
                    <div className="confirm-delivery">
                        <span className="confirm-delivery-icon">📦</span>
                        <div>
                            <div className="confirm-delivery-title">Estimated Delivery</div>
                            <div className="confirm-delivery-text">5–7 business days</div>
                        </div>
                    </div>

                    {/* Total */}
                    <div className="confirm-total-row">
                        <span>Total Paid</span>
                        <span className="confirm-total-val">${order.total_amount.toFixed(0)}</span>
                    </div>

                    <div className="confirm-actions">
                        <Link href="/marketplace" className="btn btn-fill">
                            <span>Continue Shopping</span><i>→</i>
                        </Link>
                        <Link href="/account" className="btn btn-ghost">
                            <span>View My Orders</span>
                        </Link>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
}

export default function OrderConfirmationPage() {
    return (
        <Suspense fallback={
            <div className="loading-screen">
                <span className="loading-text">Loading...</span>
            </div>
        }>
            <OrderConfirmationContent />
        </Suspense>
    );
}
