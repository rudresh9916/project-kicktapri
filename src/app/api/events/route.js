import { NextResponse } from "next/server";

export async function POST(request) {
    try {
        const { getDb } = require("@/lib/db");
        const db = getDb();
        const body = await request.json();
        const { product_id, event_type, session_id } = body;

        if (!product_id || !event_type) {
            return NextResponse.json({ error: "product_id and event_type are required" }, { status: 400 });
        }

        const validTypes = ["view", "wishlist", "cart", "purchase"];
        if (!validTypes.includes(event_type)) {
            return NextResponse.json({ error: "Invalid event_type" }, { status: 400 });
        }

        db.prepare(
            "INSERT INTO customer_events (product_id, event_type, session_id) VALUES (?, ?, ?)"
        ).run(product_id, event_type, session_id || "anonymous");

        return NextResponse.json({ success: true }, { status: 201 });
    } catch (error) {
        console.error("POST /api/events error:", error);
        return NextResponse.json({ error: "Failed to record event" }, { status: 500 });
    }
}

export async function GET() {
    try {
        const { getDb } = require("@/lib/db");
        const db = getDb();

        const events = db.prepare(`
            SELECT
                p.id as product_id,
                p.name as product_name,
                p.brand,
                SUM(CASE WHEN ce.event_type = 'view' THEN 1 ELSE 0 END) as views,
                SUM(CASE WHEN ce.event_type = 'wishlist' THEN 1 ELSE 0 END) as wishlists,
                SUM(CASE WHEN ce.event_type = 'cart' THEN 1 ELSE 0 END) as carts
            FROM products p
            LEFT JOIN customer_events ce ON p.id = ce.product_id
            GROUP BY p.id
            ORDER BY views DESC
        `).all();

        return NextResponse.json(events);
    } catch (error) {
        console.error("GET /api/events error:", error);
        return NextResponse.json({ error: "Failed to fetch events" }, { status: 500 });
    }
}
