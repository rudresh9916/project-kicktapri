import { NextResponse } from "next/server";

export async function GET() {
    try {
        const { getDb } = require("@/lib/db");
        const { trainModel } = require("@/lib/ai-trainer");
        const db = getDb();

        const result = trainModel(db);

        return NextResponse.json(result);
    } catch (error) {
        console.error("GET /api/ai/train error:", error);
        return NextResponse.json({ error: "Failed to train model" }, { status: 500 });
    }
}
