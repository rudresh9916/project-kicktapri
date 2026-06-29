import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const { getDb } = require("@/lib/db");
const { parseSession } = require("@/lib/auth");

/**
 * GET /api/orders
 * - Customer: returns their own orders
 * - Seller: returns ALL orders with customer info
 */
export async function GET() {
    try {
        const cookieStore = await cookies();
        const session = cookieStore.get("session");
        if (!session?.value) {
            return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
        }

        const user = parseSession(session.value);
        if (!user) {
            return NextResponse.json({ error: "Invalid session" }, { status: 401 });
        }

        const db = getDb();

        if (user.role === "seller") {
            // Sellers see all orders with customer info
            const orders = db.prepare(`
                SELECT o.*, u.name AS customer_name, u.email AS customer_email,
                       (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) AS items_count
                FROM orders o
                LEFT JOIN users u ON u.id = o.customer_id
                ORDER BY o.created_at DESC
            `).all();
            return NextResponse.json(orders);
        } else {
            // Customers see only their own orders
            const orders = db.prepare(`
                SELECT o.*,
                       (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) AS items_count
                FROM orders o
                WHERE o.customer_id = ?
                ORDER BY o.created_at DESC
            `).all(user.id);
            return NextResponse.json(orders);
        }
    } catch (err) {
        console.error("GET /api/orders error:", err);
        return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
    }
}

/**
 * POST /api/orders
 * Creates an order + order_items, decrements product stock.
 * Body: { items: [{ id, name, brand, price, quantity, size, image_url }], shipping_address }
 */
export async function POST(request) {
    try {
        const cookieStore = await cookies();
        const session = cookieStore.get("session");
        if (!session?.value) {
            return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
        }

        const user = parseSession(session.value);
        if (!user) {
            return NextResponse.json({ error: "Invalid session" }, { status: 401 });
        }

        const { items, shipping_address } = await request.json();

        if (!items || !Array.isArray(items) || items.length === 0) {
            return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
        }

        if (!shipping_address || !shipping_address.trim()) {
            return NextResponse.json({ error: "Shipping address is required" }, { status: 400 });
        }

        const db = getDb();

        // Calculate total
        const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const shippingFee = 99;
        const totalAmount = subtotal + shippingFee;

        // Use a transaction for atomicity
        const createOrder = db.transaction(() => {
            // Insert order
            const orderResult = db.prepare(
                "INSERT INTO orders (customer_id, total_amount, status, shipping_address) VALUES (?, ?, ?, ?)"
            ).run(user.id, totalAmount, "pending", shipping_address.trim());

            const orderId = orderResult.lastInsertRowid;

            // Insert order items and decrement stock
            const insertItem = db.prepare(
                "INSERT INTO order_items (order_id, product_id, quantity, price_at_order, size) VALUES (?, ?, ?, ?, ?)"
            );
            const decrementStock = db.prepare(
                "UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?"
            );

            for (const item of items) {
                insertItem.run(orderId, item.id, item.quantity, item.price, item.size || "");
                decrementStock.run(item.quantity, item.id);
            }

            return orderId;
        });

        const orderId = createOrder();

        return NextResponse.json({ orderId, total: totalAmount }, { status: 201 });
    } catch (err) {
        console.error("POST /api/orders error:", err);
        return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
    }
}
