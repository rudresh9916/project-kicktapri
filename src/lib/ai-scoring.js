/**
 * AI Inventory Priority Scoring Algorithm
 * 
 * Weighs three factors:
 * - Sales Velocity (40%): How frequently the product sells
 * - Stock Urgency (35%): How low the stock is relative to demand
 * - Demand Trend (25%): Recent sales vs older sales ratio
 * 
 * Returns a 0-100 priority score per product
 */

function calculatePriorityScores(products, sales, weights) {
    if (!products.length) return [];

    // Use learned weights if provided, otherwise defaults
    const wV = weights?.velocity ?? 0.40;
    const wU = weights?.urgency ?? 0.35;
    const wT = weights?.trend ?? 0.25;

    const now = Date.now();
    const RECENT_WINDOW = 7 * 86400000;   // 7 days
    const OLDER_WINDOW = 30 * 86400000;   // 30 days

    // Group sales by product
    const salesByProduct = {};
    for (const sale of sales) {
        if (!salesByProduct[sale.product_id]) {
            salesByProduct[sale.product_id] = [];
        }
        salesByProduct[sale.product_id].push(sale);
    }

    // Calculate raw scores for each product
    const rawScores = products.map((product) => {
        const productSales = salesByProduct[product.id] || [];

        // --- Sales Velocity ---
        const totalSalesQty = productSales.reduce((sum, s) => sum + s.quantity, 0);
        const salesVelocity = totalSalesQty; // raw count

        // --- Stock Urgency ---
        // Lower stock + higher sales = higher urgency
        const avgDailySales = totalSalesQty / 30;
        const daysOfStockLeft = avgDailySales > 0 ? product.stock / avgDailySales : 999;
        const stockUrgency = Math.max(0, 100 - daysOfStockLeft * 3); // scale it

        // --- Demand Trend ---
        const recentSales = productSales.filter(
            (s) => now - new Date(s.created_at).getTime() < RECENT_WINDOW
        ).reduce((sum, s) => sum + s.quantity, 0);

        const olderSales = productSales.filter(
            (s) => {
                const age = now - new Date(s.created_at).getTime();
                return age >= RECENT_WINDOW && age < OLDER_WINDOW;
            }
        ).reduce((sum, s) => sum + s.quantity, 0);

        // Trend: if recent > older proportionally, demand is rising
        let demandTrend = 50; // neutral
        if (olderSales > 0) {
            const weeklyOlder = olderSales / 3.3; // ~23 days / 7
            const ratio = recentSales / weeklyOlder;
            demandTrend = Math.min(100, ratio * 50);
        } else if (recentSales > 0) {
            demandTrend = 80; // new demand with no history
        }

        return {
            productId: product.id,
            productName: product.name,
            brand: product.brand,
            price: product.price,
            stock: product.stock,
            image_url: product.image_url,
            totalSales: totalSalesQty,
            recentSales,
            salesVelocity,
            stockUrgency,
            demandTrend,
            daysOfStockLeft: Math.round(daysOfStockLeft),
        };
    });

    // Normalize sales velocity to 0-100
    const maxVelocity = Math.max(...rawScores.map((s) => s.salesVelocity), 1);

    const scored = rawScores.map((s) => {
        const normalizedVelocity = (s.salesVelocity / maxVelocity) * 100;

        // Weighted composite score using dynamic weights
        const priorityScore = Math.round(
            normalizedVelocity * wV +
            s.stockUrgency * wU +
            s.demandTrend * wT
        );

        return {
            ...s,
            salesVelocityNormalized: Math.round(normalizedVelocity),
            priorityScore: Math.min(100, Math.max(0, priorityScore)),
        };
    });

    // Sort by priority descending
    scored.sort((a, b) => b.priorityScore - a.priorityScore);

    // Assign labels
    return scored.map((s, i) => ({
        ...s,
        rank: i + 1,
        priorityLabel:
            s.priorityScore >= 75
                ? "Critical"
                : s.priorityScore >= 50
                    ? "High"
                    : s.priorityScore >= 25
                        ? "Medium"
                        : "Low",
    }));
}

module.exports = { calculatePriorityScores };
