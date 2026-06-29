"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Footer from "@/components/Footer";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";

// Stripe test publishable key — replace with your own from https://dashboard.stripe.com/test/apikeys
const STRIPE_PK = process.env.NEXT_PUBLIC_STRIPE_PK || "pk_test_REPLACE_WITH_YOUR_TEST_KEY";
const stripePromise = loadStripe(STRIPE_PK);

// Card element styling to match KICKTAPRI design
const CARD_STYLE = {
    style: {
        base: {
            fontSize: "14px",
            fontFamily: "'Space Mono', monospace",
            color: "#0C0C0C",
            letterSpacing: "0.04em",
            "::placeholder": { color: "#888580" },
        },
        invalid: { color: "#C0392B" },
    },
};

/**
 * Inner checkout form — needs to be inside <Elements> to use Stripe hooks
 */
function CheckoutForm() {
    const router = useRouter();
    const stripe = useStripe();
    const elements = useElements();

    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("cod");
    const [form, setForm] = useState({
        fullName: "",
        phone: "",
        address1: "",
        address2: "",
        city: "",
        state: "",
        pincode: "",
    });

    useEffect(() => {
        const data = JSON.parse(localStorage.getItem("kicktapri_cart") || "[]");
        if (data.length === 0) {
            router.push("/cart");
            return;
        }
        setCart(data);
    }, [router]);

    function onChange(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
        setError("");
    }

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shippingFee = 99;
    const total = subtotal + shippingFee;

    async function handlePlaceOrder(e) {
        e.preventDefault();
        setError("");

        // Validate required fields
        if (!form.fullName.trim() || !form.phone.trim() || !form.address1.trim() || !form.city.trim() || !form.state.trim() || !form.pincode.trim()) {
            setError("Please fill in all required delivery fields.");
            return;
        }

        setLoading(true);

        const shippingAddress = [
            form.fullName,
            form.phone,
            form.address1,
            form.address2,
            `${form.city}, ${form.state} — ${form.pincode}`,
        ]
            .filter(Boolean)
            .join("\n");

        try {
            // ── ONLINE PAYMENT via Stripe ──
            if (paymentMethod === "online") {
                if (!stripe || !elements) {
                    setError("Stripe is still loading. Please wait.");
                    setLoading(false);
                    return;
                }

                // 1. Create payment intent on server
                const intentRes = await fetch("/api/payment/create-intent", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ amount: Math.round(total * 100) }), // convert to cents
                });
                const intentData = await intentRes.json();

                if (!intentRes.ok) {
                    setError(intentData.error || "Failed to create payment.");
                    setLoading(false);
                    return;
                }

                // 2. Confirm card payment
                const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(
                    intentData.clientSecret,
                    {
                        payment_method: {
                            card: elements.getElement(CardElement),
                            billing_details: { name: form.fullName },
                        },
                    }
                );

                if (stripeError) {
                    setError(stripeError.message);
                    setLoading(false);
                    return;
                }

                if (paymentIntent.status !== "succeeded") {
                    setError("Payment was not successful. Please try again.");
                    setLoading(false);
                    return;
                }
            }

            // ── CREATE ORDER (for both COD and online) ──
            const res = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    items: cart,
                    shipping_address: shippingAddress,
                    payment_method: paymentMethod,
                }),
            });
            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Failed to place order.");
                setLoading(false);
                return;
            }

            // Clear cart
            localStorage.setItem("kicktapri_cart", "[]");
            window.dispatchEvent(new Event("storage"));

            // Redirect to confirmation
            router.push(`/order-confirmation?id=${data.orderId}`);
        } catch {
            setError("Something went wrong. Please try again.");
            setLoading(false);
        }
    }

    if (cart.length === 0) {
        return (
            <div className="loading-screen">
                <span className="loading-text">Loading...</span>
            </div>
        );
    }

    return (
        <div>
            <div className="checkout-wrap">
                <div className="checkout-header">
                    <Link href="/cart" className="checkout-back">← Back to Cart</Link>
                    <h1 className="checkout-title">Checkout</h1>
                    <div className="checkout-sub">Complete your order</div>
                </div>

                {error && <div className="auth-error" style={{ marginBottom: 20 }}>{error}</div>}

                <form onSubmit={handlePlaceOrder} className="checkout-grid">
                    {/* Left — Delivery Address */}
                    <div className="checkout-left">
                        <div className="checkout-section">
                            <div className="checkout-section-title">Delivery Address</div>
                            <div className="checkout-form-grid">
                                <div className="auth-field checkout-field-full">
                                    <label className="auth-label">Full Name *</label>
                                    <input
                                        type="text"
                                        name="fullName"
                                        value={form.fullName}
                                        onChange={onChange}
                                        className="auth-input"
                                        placeholder="Your full name"
                                        required
                                    />
                                </div>
                                <div className="auth-field checkout-field-full">
                                    <label className="auth-label">Phone Number *</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={form.phone}
                                        onChange={onChange}
                                        className="auth-input"
                                        placeholder="+91 XXXXX XXXXX"
                                        required
                                    />
                                </div>
                                <div className="auth-field checkout-field-full">
                                    <label className="auth-label">Address Line 1 *</label>
                                    <input
                                        type="text"
                                        name="address1"
                                        value={form.address1}
                                        onChange={onChange}
                                        className="auth-input"
                                        placeholder="House/Flat No., Building, Street"
                                        required
                                    />
                                </div>
                                <div className="auth-field checkout-field-full">
                                    <label className="auth-label">Address Line 2</label>
                                    <input
                                        type="text"
                                        name="address2"
                                        value={form.address2}
                                        onChange={onChange}
                                        className="auth-input"
                                        placeholder="Landmark, Area (optional)"
                                    />
                                </div>
                                <div className="auth-field">
                                    <label className="auth-label">City *</label>
                                    <input
                                        type="text"
                                        name="city"
                                        value={form.city}
                                        onChange={onChange}
                                        className="auth-input"
                                        placeholder="City"
                                        required
                                    />
                                </div>
                                <div className="auth-field">
                                    <label className="auth-label">State *</label>
                                    <input
                                        type="text"
                                        name="state"
                                        value={form.state}
                                        onChange={onChange}
                                        className="auth-input"
                                        placeholder="State"
                                        required
                                    />
                                </div>
                                <div className="auth-field">
                                    <label className="auth-label">Pincode *</label>
                                    <input
                                        type="text"
                                        name="pincode"
                                        value={form.pincode}
                                        onChange={onChange}
                                        className="auth-input"
                                        placeholder="6-digit pincode"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Payment Method */}
                        <div className="checkout-section">
                            <div className="checkout-section-title">Payment Method</div>
                            <div className="checkout-payment-options">
                                <button
                                    type="button"
                                    className={`checkout-payment-btn ${paymentMethod === "cod" ? "active" : ""}`}
                                    onClick={() => setPaymentMethod("cod")}
                                >
                                    <span className="checkout-payment-icon">💵</span>
                                    <div>
                                        <div className="checkout-payment-name">Cash on Delivery</div>
                                        <div className="checkout-payment-desc">Pay when you receive</div>
                                    </div>
                                </button>
                                <button
                                    type="button"
                                    className={`checkout-payment-btn ${paymentMethod === "online" ? "active" : ""}`}
                                    onClick={() => setPaymentMethod("online")}
                                >
                                    <span className="checkout-payment-icon">💳</span>
                                    <div>
                                        <div className="checkout-payment-name">
                                            Online Payment
                                            <span className="checkout-stripe-badge">Stripe</span>
                                        </div>
                                        <div className="checkout-payment-desc">Card payment · Test mode</div>
                                    </div>
                                </button>
                            </div>

                            {/* Stripe Card Input */}
                            {paymentMethod === "online" && (
                                <div className="stripe-card-section">
                                    <div className="stripe-card-label">Card Details</div>
                                    <div className="stripe-card-info">
                                        Use test card: <strong>4242 4242 4242 4242</strong> · Any future date · Any CVC
                                    </div>
                                    <div className="stripe-card-element">
                                        <CardElement options={CARD_STYLE} />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right — Order Summary */}
                    <div className="checkout-right">
                        <div className="checkout-summary">
                            <div className="checkout-summary-title">Order Summary</div>
                            <div className="checkout-summary-items">
                                {cart.map((item, idx) => (
                                    <div className="checkout-summary-item" key={`${item.id}-${item.size}-${idx}`}>
                                        <div className="checkout-summary-item-img">
                                            {item.image_url ? (
                                                <img src={item.image_url} alt={item.name} />
                                            ) : (
                                                <span>👟</span>
                                            )}
                                        </div>
                                        <div className="checkout-summary-item-info">
                                            <div className="checkout-summary-item-name">{item.name}</div>
                                            <div className="checkout-summary-item-meta">
                                                Size {item.size} · Qty {item.quantity}
                                            </div>
                                        </div>
                                        <div className="checkout-summary-item-price">
                                            ${(item.price * item.quantity).toFixed(0)}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="cart-summary-divider"></div>

                            <div className="cart-summary-row">
                                <span>Subtotal</span>
                                <span>${subtotal.toFixed(0)}</span>
                            </div>
                            <div className="cart-summary-row">
                                <span>Shipping</span>
                                <span>₹99</span>
                            </div>
                            <div className="cart-summary-divider"></div>
                            <div className="cart-summary-row cart-summary-total">
                                <span>Total</span>
                                <span>${subtotal.toFixed(0)} + ₹99</span>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-fill cart-checkout-btn"
                                disabled={loading}
                            >
                                <span>
                                    {loading
                                        ? "Processing…"
                                        : paymentMethod === "online"
                                            ? "Pay & Place Order"
                                            : "Place Order"}
                                </span>
                                {!loading && <i>→</i>}
                            </button>

                            <div className="checkout-secure">
                                🔒 Secure checkout — {paymentMethod === "online" ? "powered by Stripe" : "your data is protected"}
                            </div>
                        </div>
                    </div>
                </form>
            </div>
            <Footer />
        </div>
    );
}

/**
 * Page wrapper — provides Stripe Elements context
 */
export default function CheckoutPage() {
    return (
        <Elements stripe={stripePromise}>
            <CheckoutForm />
        </Elements>
    );
}
