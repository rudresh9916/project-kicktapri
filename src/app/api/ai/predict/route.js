import { NextResponse } from "next/server";

export async function POST(request) {
    try {
        const { getDb } = require("@/lib/db");
        const db = getDb();
        const body = await request.json();
        const { product_id, predicted_score, predicted_restock, weights_used } = body;

        if (!product_id) {
            return NextResponse.json({ error: "product_id is required" }, { status: 400 });
        }

        const result = db.prepare(
            "INSERT INTO ai_predictions (product_id, predicted_score, predicted_restock, weights_used) VALUES (?, ?, ?, ?)"
        ).run(
            product_id,
            predicted_score || 0,
            predicted_restock || 0,
            typeof weights_used === "object" ? JSON.stringify(weights_used) : weights_used || "{}"
        );

        return NextResponse.json({
            id: result.lastInsertRowid,
            product_id,
            predicted_score,
            predicted_restock,
        }, { status: 201 });
    } catch (error) {
        console.error("POST /api/ai/predict error:", error);
        return NextResponse.json({ error: "Failed to save prediction" }, { status: 500 });
    }
}
