import { NextResponse } from "next/server";

export async function GET() {
    try {
        const { getDb } = require("@/lib/db");
        const db = getDb();
        const products = db.prepare("SELECT * FROM products ORDER BY created_at DESC").all();
        return NextResponse.json(products);
    } catch (error) {
        console.error("GET /api/products error:", error);
        return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const { getDb } = require("@/lib/db");
        const db = getDb();
        const body = await request.json();
        const { name, brand, price, stock, image_url, category } = body;

        if (!name || !price) {
            return NextResponse.json({ error: "Name and price are required" }, { status: 400 });
        }

        const result = db.prepare(
            "INSERT INTO products (name, brand, price, stock, image_url, category) VALUES (?, ?, ?, ?, ?, ?)"
        ).run(
            name,
            brand || "Unknown",
            parseFloat(price),
            parseInt(stock) || 0,
            image_url || "",
            category || "Sneakers"
        );

        const product = db.prepare("SELECT * FROM products WHERE id = ?").get(result.lastInsertRowid);
        return NextResponse.json(product, { status: 201 });
    } catch (error) {
        console.error("POST /api/products error:", error);
        return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
    }
}
