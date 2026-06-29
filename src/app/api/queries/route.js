import { NextResponse } from "next/server";
import { cookies } from "next/headers";

/**
 * GET /api/queries
 * - Sellers: get ALL queries with customer info
 * - Customers: get only their own queries
 *
 * POST /api/queries
 * - Customers submit a new support query
 */
export async function GET() {
    try {
        const { getDb } = require("@/lib/db");
        const { parseSession } = require("@/lib/auth");
        const db = getDb();

        const cookieStore = await cookies();
        const session = cookieStore.get("session");
        if (!session?.value) {
            return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
        }

        const user = parseSession(session.value);
        if (!user) {
            return NextResponse.json({ error: "Invalid session" }, { status: 401 });
        }

        if (user.role === "seller") {
            const queries = db.prepare(`
                SELECT q.*, u.name AS customer_name, u.email AS customer_email,
                       p.name AS product_name
                FROM queries q
                LEFT JOIN users u ON u.id = q.customer_id
                LEFT JOIN products p ON p.id = q.product_id
                ORDER BY q.created_at DESC
            `).all();
            return NextResponse.json(queries);
        } else {
            const queries = db.prepare(`
                SELECT q.*, p.name AS product_name
                FROM queries q
                LEFT JOIN products p ON p.id = q.product_id
                WHERE q.customer_id = ?
                ORDER BY q.created_at DESC
            `).all(user.id);
            return NextResponse.json(queries);
        }
    } catch (error) {
        console.error("GET /api/queries error:", error);
        return NextResponse.json({ error: "Failed to fetch queries" }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const { getDb } = require("@/lib/db");
        const { parseSession } = require("@/lib/auth");
        const db = getDb();

        const cookieStore = await cookies();
        const session = cookieStore.get("session");
        if (!session?.value) {
            return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
        }

        const user = parseSession(session.value);
        if (!user) {
            return NextResponse.json({ error: "Invalid session" }, { status: 401 });
        }

        const { subject, message, product_id } = await request.json();

        if (!subject || !subject.trim()) {
            return NextResponse.json({ error: "Subject is required" }, { status: 400 });
        }
        if (!message || !message.trim()) {
            return NextResponse.json({ error: "Message is required" }, { status: 400 });
        }

        const result = db.prepare(
            "INSERT INTO queries (customer_id, product_id, subject, message) VALUES (?, ?, ?, ?)"
        ).run(user.id, product_id || null, subject.trim(), message.trim());

        const query = db.prepare("SELECT * FROM queries WHERE id = ?").get(result.lastInsertRowid);

        return NextResponse.json(query, { status: 201 });
    } catch (error) {
        console.error("POST /api/queries error:", error);
        return NextResponse.json({ error: "Failed to submit query" }, { status: 500 });
    }
}
