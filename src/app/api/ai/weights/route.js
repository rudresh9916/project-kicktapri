import { NextResponse } from "next/server";

export async function GET() {
    try {
        const { getDb } = require("@/lib/db");
        const db = getDb();

        const weights = db.prepare(
            "SELECT * FROM ai_weights ORDER BY created_at DESC LIMIT 1"
        ).get();

        if (weights) {
            return NextResponse.json({
                velocity: weights.velocity_weight,
                urgency: weights.urgency_weight,
                trend: weights.trend_weight,
                accuracy: weights.accuracy,
                epoch: weights.epoch,
                created_at: weights.created_at,
            });
        }

        return NextResponse.json({
            velocity: 0.40,
            urgency: 0.35,
            trend: 0.25,
            accuracy: 0,
            epoch: 0,
            created_at: null,
            isDefault: true,
        });
    } catch (error) {
        console.error("GET /api/ai/weights error:", error);
        return NextResponse.json({ error: "Failed to fetch weights" }, { status: 500 });
    }
}

export async function DELETE() {
    try {
        const { getDb } = require("@/lib/db");
        const db = getDb();
        db.prepare("DELETE FROM ai_weights").run();
        return NextResponse.json({ success: true, message: "Weights reset to defaults" });
    } catch (error) {
        console.error("DELETE /api/ai/weights error:", error);
        return NextResponse.json({ error: "Failed to reset weights" }, { status: 500 });
    }
}
