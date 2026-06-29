import { NextResponse } from "next/server";
import { cookies } from "next/headers";

/**
 * PATCH /api/queries/:id/reply
 * Seller replies to a customer query — sets reply text and status to 'answered'.
 */
export async function PATCH(request, { params }) {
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
        if (!user || user.role !== "seller") {
            return NextResponse.json({ error: "Only sellers can reply to queries" }, { status: 403 });
        }

        const { id } = await params;
        const { reply } = await request.json();

        if (!reply || !reply.trim()) {
            return NextResponse.json({ error: "Reply is required" }, { status: 400 });
        }

        db.prepare(
            "UPDATE queries SET reply = ?, status = 'answered', replied_at = CURRENT_TIMESTAMP WHERE id = ?"
        ).run(reply.trim(), id);

        const updated = db.prepare("SELECT * FROM queries WHERE id = ?").get(id);

        return NextResponse.json(updated);
    } catch (error) {
        console.error("PATCH /api/queries/[id]/reply error:", error);
        return NextResponse.json({ error: "Failed to reply" }, { status: 500 });
    }
}
