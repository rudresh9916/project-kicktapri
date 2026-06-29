import { NextResponse } from "next/server";

export async function GET() {
    try {
        const { getDb } = require("@/lib/db");
        const { calculatePriorityScores } = require("@/lib/ai-scoring");
        const db = getDb();

        const products = db.prepare("SELECT * FROM products").all();
        const sales = db.prepare("SELECT * FROM sales").all();

        // Try to get learned weights from database
        let weights = null;
        try {
            const learnedWeights = db.prepare(
                "SELECT * FROM ai_weights ORDER BY created_at DESC LIMIT 1"
            ).get();
            if (learnedWeights) {
                weights = {
                    velocity: learnedWeights.velocity_weight,
                    urgency: learnedWeights.urgency_weight,
                    trend: learnedWeights.trend_weight,
                };
            }
        } catch (e) {
            // ai_weights table may not exist yet, use defaults
        }

        const rankings = calculatePriorityScores(products, sales, weights);

        return NextResponse.json(rankings);
    } catch (error) {
        console.error("GET /api/analytics error:", error);
        return NextResponse.json({ error: "Failed to compute analytics" }, { status: 500 });
    }
}
