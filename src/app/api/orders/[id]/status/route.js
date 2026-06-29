import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const { getDb } = require("@/lib/db");
const { parseSession } = require("@/lib/auth");

const VALID_STATUSES = ["pending", "confirmed", "shipped", "delivered"];

/**
 * PATCH /api/orders/[id]/status
 * Seller-only: update order status.
 * Body: { status: "confirmed" | "shipped" | "delivered" }
 */
export async function PATCH(request, { params }) {
    try {
        const cookieStore = await cookies();
        const session = cookieStore.get("session");
        if (!session?.value) {
            return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
        }

        const user = parseSession(session.value);
        if (!user || user.role !== "seller") {
            return NextResponse.json({ error: "Sellers only" }, { status: 403 });
        }

        const { id } = await params;
        const { status } = await request.json();

        if (!VALID_STATUSES.includes(status)) {
            return NextResponse.json(
                { error: `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}` },
                { status: 400 }
            );
        }

        const db = getDb();
        const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(id);

        if (!order) {
            return NextResponse.json({ error: "Order not found" }, { status: 404 });
        }

        db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, id);

        return NextResponse.json({ success: true, orderId: id, status });
    } catch (err) {
        console.error("PATCH /api/orders/[id]/status error:", err);
        return NextResponse.json({ error: "Failed to update status" }, { status: 500 });
    }
}
