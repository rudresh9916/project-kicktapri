import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const { getDb } = require("@/lib/db");
const { parseSession } = require("@/lib/auth");

/**
 * GET /api/orders/[id]
 * Returns a single order with its items (joined with product data).
 * Accessible by the owning customer or any seller.
 */
export async function GET(request, { params }) {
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

        const { id } = await params;
        const db = getDb();

        const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(id);

        if (!order) {
            return NextResponse.json({ error: "Order not found" }, { status: 404 });
        }

        // Only the owning customer or a seller can view
        if (user.role !== "seller" && order.customer_id !== user.id) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        // Fetch order items with product details
        const items = db.prepare(`
            SELECT oi.*, p.name AS product_name, p.brand, p.image_url
            FROM order_items oi
            LEFT JOIN products p ON p.id = oi.product_id
            WHERE oi.order_id = ?
        `).all(id);

        // Fetch customer info if seller
        let customer = null;
        if (user.role === "seller") {
            customer = db.prepare("SELECT id, name, email FROM users WHERE id = ?").get(order.customer_id);
        }

        return NextResponse.json({ order, items, customer });
    } catch (err) {
        console.error("GET /api/orders/[id] error:", err);
        return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 });
    }
}
