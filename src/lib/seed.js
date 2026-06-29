/**
 * Seed Data — Sneaker Marketplace
 *
 * Inserts 25 premium sneaker products across 7 brands,
 * realistic sales history spread over the past 30 days
 * with demand patterns that produce clear priority tiers,
 * and 2 demo user accounts.
 * Only runs if the products table is empty.
 */

const crypto = require("crypto");

function hashPassword(password) {
    return crypto.createHash("sha256").update(password).digest("hex");
}

function seedIfEmpty(db) {
    const count = db.prepare("SELECT COUNT(*) as count FROM products").get();
    if (count.count > 0) return;

    // ── Products (25 total) ──────────────────────────────────
    const products = [
        // NIKE (7)
        { name: "Nike Air Force 1 Low",       brand: "Nike",        price: 100, stock: 45, image_url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600", category: "Lifestyle" },
        { name: "Nike Air Max 90",            brand: "Nike",        price: 130, stock: 8,  image_url: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600", category: "Running" },
        { name: "Nike Air Max 270",           brand: "Nike",        price: 150, stock: 22, image_url: "https://images.unsplash.com/photo-1514989940723-e8e51635b782?w=600", category: "Running" },
        { name: "Nike Dunk Low",              brand: "Nike",        price: 110, stock: 5,  image_url: "https://images.unsplash.com/photo-1612015670817-0127d21628d4?w=600", category: "Lifestyle" },
        { name: "Nike React Infinity Run",    brand: "Nike",        price: 160, stock: 30, image_url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600", category: "Running" },
        { name: "Nike Blazer Mid 77",         brand: "Nike",        price: 105, stock: 18, image_url: "https://images.unsplash.com/photo-1579338559194-a162d19bf842?w=600", category: "Lifestyle" },
        { name: "Nike Kyrie 7",               brand: "Nike",        price: 150, stock: 12, image_url: "https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=600", category: "Basketball" },

        // JORDAN (4)
        { name: "Jordan Retro 1 High OG",     brand: "Jordan",      price: 180, stock: 3,  image_url: "https://images.unsplash.com/photo-1556906781-9a412961a28c?w=600", category: "Basketball" },
        { name: "Jordan Retro 4",             brand: "Jordan",      price: 210, stock: 6,  image_url: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=600", category: "Basketball" },
        { name: "Jordan Retro 11",            brand: "Jordan",      price: 220, stock: 4,  image_url: "https://images.unsplash.com/photo-1605348532760-6753d2c43329?w=600", category: "Basketball" },
        { name: "Jordan Retro 3",             brand: "Jordan",      price: 195, stock: 9,  image_url: "https://images.unsplash.com/photo-1584735175315-9d5df23be4be?w=600", category: "Basketball" },

        // ADIDAS (4)
        { name: "Adidas Yeezy 350 V2",        brand: "Adidas",      price: 220, stock: 7,  image_url: "https://images.unsplash.com/photo-1604671801908-6f0c6a092c05?w=600", category: "Lifestyle" },
        { name: "Adidas Ultraboost 22",        brand: "Adidas",      price: 180, stock: 25, image_url: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600", category: "Running" },
        { name: "Adidas Stan Smith",           brand: "Adidas",      price: 85,  stock: 40, image_url: "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?w=600", category: "Lifestyle" },
        { name: "Adidas Superstar",            brand: "Adidas",      price: 90,  stock: 35, image_url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600", category: "Lifestyle" },

        // NEW BALANCE (3)
        { name: "New Balance 550",             brand: "New Balance", price: 110, stock: 20, image_url: "https://images.unsplash.com/photo-1539185441755-769473a23570?w=600", category: "Lifestyle" },
        { name: "New Balance 990v5",           brand: "New Balance", price: 185, stock: 14, image_url: "https://images.unsplash.com/photo-1539185441755-769473a23570?w=600", category: "Running" },
        { name: "New Balance 574",             brand: "New Balance", price: 95,  stock: 28, image_url: "https://images.unsplash.com/photo-1539185441755-769473a23570?w=600", category: "Lifestyle" },

        // CONVERSE (3)
        { name: "Converse Chuck Taylor All Star", brand: "Converse", price: 65,  stock: 50, image_url: "https://images.unsplash.com/photo-1494496195158-c3bc6460e69a?w=600", category: "Lifestyle" },
        { name: "Converse Chuck 70 High",      brand: "Converse",    price: 85,  stock: 32, image_url: "https://images.unsplash.com/photo-1494496195158-c3bc6460e69a?w=600", category: "Lifestyle" },
        { name: "Converse Run Star Hike",      brand: "Converse",    price: 110, stock: 15, image_url: "https://images.unsplash.com/photo-1465453869711-7e174808ace9?w=600", category: "Lifestyle" },

        // PUMA (2)
        { name: "Puma Suede Classic",          brand: "Puma",        price: 75,  stock: 38, image_url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600", category: "Lifestyle" },
        { name: "Puma RS-X",                   brand: "Puma",        price: 95,  stock: 22, image_url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600", category: "Lifestyle" },

        // ASICS (2)
        { name: "Asics Gel Kayano 28",         brand: "Asics",       price: 160, stock: 16, image_url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600", category: "Running" },
        { name: "Asics Gel Nimbus 24",         brand: "Asics",       price: 155, stock: 11, image_url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600", category: "Running" },
    ];

    const insertProduct = db.prepare(
        "INSERT INTO products (name, brand, price, stock, image_url, category) VALUES (?, ?, ?, ?, ?, ?)"
    );

    for (const p of products) {
        insertProduct.run(p.name, p.brand, p.price, p.stock, p.image_url, p.category);
    }

    // ── Sales (past 30 days) ─────────────────────────────────
    // Demand tiers create clear Critical / High / Medium / Low priority spread
    //
    //   HIGH DEMAND  (15–25 sales, concentrated in last 7 days → rising trend)
    //   MED DEMAND   (8–14 sales, evenly spread)
    //   LOW DEMAND   (2–6 sales, spread across 30 days)
    //   NEAR ZERO    (0–3 sales)

    const insertSale = db.prepare(
        "INSERT INTO sales (product_id, quantity, price_at_sale, created_at) VALUES (?, ?, ?, ?)"
    );

    const now = Date.now();

    // pid maps to 1-indexed product array position
    const salesPatterns = [
        // ── HIGH DEMAND (rising trend — heavy in last 7 days) ──
        { pid: 8,  count: 24, recentBias: 0.70 },  // Jordan Retro 1 High OG
        { pid: 4,  count: 22, recentBias: 0.75 },  // Nike Dunk Low
        { pid: 12, count: 20, recentBias: 0.65 },  // Adidas Yeezy 350 V2
        { pid: 10, count: 18, recentBias: 0.70 },  // Jordan Retro 11
        { pid: 9,  count: 16, recentBias: 0.60 },  // Jordan Retro 4

        // ── MEDIUM DEMAND (evenly spread) ──
        { pid: 2,  count: 14, recentBias: 0.30 },  // Nike Air Max 90
        { pid: 3,  count: 12, recentBias: 0.35 },  // Nike Air Max 270
        { pid: 13, count: 11, recentBias: 0.30 },  // Adidas Ultraboost 22
        { pid: 16, count: 10, recentBias: 0.35 },  // New Balance 550
        { pid: 7,  count: 9,  recentBias: 0.30 },  // Nike Kyrie 7
        { pid: 11, count: 10, recentBias: 0.40 },  // Jordan Retro 3
        { pid: 1,  count: 12, recentBias: 0.25 },  // Nike Air Force 1 Low (high stock dilutes urgency)
        { pid: 21, count: 8,  recentBias: 0.35 },  // Converse Run Star Hike
        { pid: 17, count: 8,  recentBias: 0.30 },  // New Balance 990v5

        // ── LOW DEMAND ──
        { pid: 14, count: 5,  recentBias: 0.20 },  // Adidas Stan Smith
        { pid: 15, count: 4,  recentBias: 0.25 },  // Adidas Superstar
        { pid: 19, count: 4,  recentBias: 0.20 },  // Converse Chuck Taylor
        { pid: 22, count: 3,  recentBias: 0.20 },  // Puma Suede Classic
        { pid: 18, count: 3,  recentBias: 0.25 },  // New Balance 574
        { pid: 20, count: 5,  recentBias: 0.30 },  // Converse Chuck 70 High
        { pid: 23, count: 4,  recentBias: 0.20 },  // Puma RS-X

        // ── NEAR ZERO DEMAND ──
        { pid: 24, count: 2,  recentBias: 0.10 },  // Asics Gel Kayano 28
        { pid: 25, count: 1,  recentBias: 0.10 },  // Asics Gel Nimbus 24
        { pid: 5,  count: 3,  recentBias: 0.15 },  // Nike React Infinity Run
        { pid: 6,  count: 2,  recentBias: 0.10 },  // Nike Blazer Mid 77
    ];

    for (const s of salesPatterns) {
        for (let i = 0; i < s.count; i++) {
            // recentBias controls how many sales fall in the last 7 days
            const isRecent = Math.random() < s.recentBias;
            const daysAgo = isRecent
                ? Math.floor(Math.random() * 7)         // last 7 days
                : 7 + Math.floor(Math.random() * 23);   // 7–30 days ago

            const created_at = new Date(now - daysAgo * 86400000 - Math.floor(Math.random() * 86400000)).toISOString();
            const product = products[s.pid - 1];
            const quantity = Math.random() > 0.75 ? 2 : 1;
            insertSale.run(s.pid, quantity, product.price * quantity, created_at);
        }
    }

    // ── Users ─────────────────────────────────────────────
    const insertUser = db.prepare(
        "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)"
    );
    insertUser.run("Seller Demo", "seller@kicktapri.com", hashPassword("seller123"), "seller");
    insertUser.run("Customer Demo", "customer@kicktapri.com", hashPassword("customer123"), "customer");
}

module.exports = { seedIfEmpty };
