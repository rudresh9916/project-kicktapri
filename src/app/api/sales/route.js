import { NextResponse } from "next/server";

export async function GET() {
    try {
        const { getDb } = require("@/lib/db");
        const db = getDb();
        const sales = db.prepare(`
            SELECT s.*, p.name as product_name, p.brand, p.image_url
            FROM sales s
            JOIN products p ON s.product_id = p.id
            ORDER BY s.created_at DESC
        `).all();
        return NextResponse.json(sales);
    } catch (error) {
        console.error("GET /api/sales error:", error);
        return NextResponse.json({ error: "Failed to fetch sales" }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const { getDb } = require("@/lib/db");
        const db = getDb();
        const body = await request.json();
        const { product_id, quantity } = body;

        if (!product_id) {
            return NextResponse.json({ error: "product_id is required" }, { status: 400 });
        }

        const product = db.prepare("SELECT * FROM products WHERE id = ?").get(product_id);
        if (!product) {
            return NextResponse.json({ error: "Product not found" }, { status: 404 });
        }

        const qty = parseInt(quantity) || 1;
        const priceAtSale = product.price * qty;

        db.prepare(
            "INSERT INTO sales (product_id, quantity, price_at_sale, created_at) VALUES (?, ?, ?, ?)"
        ).run(product_id, qty, priceAtSale, new Date().toISOString());

        // Decrease stock
        db.prepare("UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?").run(qty, product_id);

        return NextResponse.json({ success: true, price_at_sale: priceAtSale }, { status: 201 });
    } catch (error) {
        console.error("POST /api/sales error:", error);
        return NextResponse.json({ error: "Failed to record sale" }, { status: 500 });
    }
}
