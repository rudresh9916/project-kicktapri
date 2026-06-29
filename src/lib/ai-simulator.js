/**
 * AI Synthetic Data Simulator
 *
 * Generates 90 days of realistic sales patterns for training
 * the AI priority model via gradient descent.
 */

function generateSyntheticData() {
    const days = 90;
    const products = [];

    // Create 8 synthetic products with varying characteristics
    const templates = [
        { id: 1, name: "High Demand Low Stock", baseVelocity: 5, stock: 3 },
        { id: 2, name: "High Demand High Stock", baseVelocity: 4, stock: 45 },
        { id: 3, name: "Medium Demand Low Stock", baseVelocity: 2.5, stock: 8 },
        { id: 4, name: "Medium Demand Med Stock", baseVelocity: 2, stock: 25 },
        { id: 5, name: "Low Demand High Stock", baseVelocity: 0.8, stock: 60 },
        { id: 6, name: "Trending Up", baseVelocity: 1.5, stock: 12 },
        { id: 7, name: "Trending Down", baseVelocity: 3, stock: 20 },
        { id: 8, name: "Steady Seller", baseVelocity: 2, stock: 30 },
    ];

    // Generate spike events — 3 random spikes where products get 3x sales for 1 week
    const spikeEvents = [];
    for (let i = 0; i < 3; i++) {
        spikeEvents.push({
            productIdx: Math.floor(Math.random() * templates.length),
            startDay: Math.floor(Math.random() * 70) + 5, // between day 5-75
            duration: 7,
            multiplier: 3,
        });
    }

    // Generate stock-out events — 2 events where products run out
    const stockOutEvents = [];
    for (let i = 0; i < 2; i++) {
        stockOutEvents.push({
            productIdx: Math.floor(Math.random() * templates.length),
            startDay: Math.floor(Math.random() * 60) + 15,
            duration: 5,
        });
    }

    // Generate daily sales data for each product over 90 days
    const dailyData = [];

    for (const template of templates) {
        const productDays = [];
        let remainingStock = template.stock + Math.floor(template.baseVelocity * days * 1.5); // enough stock

        for (let day = 0; day < days; day++) {
            let velocity = template.baseVelocity;

            // Apply seasonal growth — 20% increase in final 30 days
            if (day >= 60) {
                velocity *= 1.2;
            }

            // Apply trending behavior
            if (template.name === "Trending Up") {
                velocity *= (1 + (day / days) * 0.8); // gradually increases
            } else if (template.name === "Trending Down") {
                velocity *= (1 - (day / days) * 0.5); // gradually decreases
            }

            // Apply spike events
            for (const spike of spikeEvents) {
                if (spike.productIdx === templates.indexOf(template) &&
                    day >= spike.startDay && day < spike.startDay + spike.duration) {
                    velocity *= spike.multiplier;
                }
            }

            // Apply stock-out events
            let stockedOut = false;
            for (const stockOut of stockOutEvents) {
                if (stockOut.productIdx === templates.indexOf(template) &&
                    day >= stockOut.startDay && day < stockOut.startDay + stockOut.duration) {
                    stockedOut = true;
                }
            }

            // Calculate actual sales with some randomness
            let dailySales = stockedOut ? 0 : Math.max(0, Math.round(
                velocity + (Math.random() - 0.5) * velocity * 0.6
            ));

            // Don't sell more than remaining stock
            dailySales = Math.min(dailySales, remainingStock);
            remainingStock -= dailySales;

            // Calculate metrics for this day
            const stockLevel = remainingStock;
            const daysOfStockLeft = velocity > 0 ? stockLevel / velocity : 999;

            productDays.push({
                day,
                productId: template.id,
                sales: dailySales,
                stock: stockLevel,
                velocity: velocity,
                stockedOut,
                daysOfStockLeft,
            });
        }

        products.push({
            id: template.id,
            name: template.name,
            baseVelocity: template.baseVelocity,
            initialStock: template.stock,
            dailyData: productDays,
        });
    }

    // Generate ground-truth priority scores based on synthetic data
    // These are "ideal" scores that the model should learn to predict
    const trainingExamples = [];

    for (const product of products) {
        // Look at windows of 7 days for recent, 30 for overall
        for (let windowEnd = 30; windowEnd < days; windowEnd += 7) {
            const recentStart = Math.max(0, windowEnd - 7);
            const olderStart = Math.max(0, windowEnd - 30);

            const recentDays = product.dailyData.slice(recentStart, windowEnd);
            const olderDays = product.dailyData.slice(olderStart, recentStart);

            const recentSales = recentDays.reduce((s, d) => s + d.sales, 0);
            const olderSales = olderDays.reduce((s, d) => s + d.sales, 0);
            const totalSales = recentSales + olderSales;

            const currentStock = product.dailyData[windowEnd - 1].stock;
            const avgVelocity = totalSales / 30;
            const daysOfStock = avgVelocity > 0 ? currentStock / avgVelocity : 999;

            // Normalize features to 0-100
            const velocityScore = Math.min(100, (totalSales / 5) * 20); // scaled
            const urgencyScore = Math.max(0, 100 - daysOfStock * 3);
            const trendScore = olderSales > 0
                ? Math.min(100, (recentSales / (olderSales / 3.3)) * 50)
                : recentSales > 0 ? 80 : 50;

            // Calculate "true" priority — what the ideal answer should be
            // Based on: did the product actually need restocking in the next 7 days?
            const nextWeek = product.dailyData.slice(windowEnd, windowEnd + 7);
            const nextWeekSales = nextWeek.reduce((s, d) => s + d.sales, 0);
            const didStockOut = nextWeek.some(d => d.stockedOut || d.stock <= 0);
            const wasHighDemand = nextWeekSales > product.baseVelocity * 7 * 1.3;

            let truePriority;
            if (didStockOut) truePriority = 95;
            else if (daysOfStock < 7 && wasHighDemand) truePriority = 85;
            else if (daysOfStock < 14) truePriority = 65;
            else if (wasHighDemand) truePriority = 55;
            else truePriority = 25;

            trainingExamples.push({
                productId: product.id,
                day: windowEnd,
                features: {
                    velocity: velocityScore,
                    urgency: urgencyScore,
                    trend: trendScore,
                },
                truePriority,
            });
        }
    }

    return {
        products,
        trainingExamples,
        spikeEvents,
        stockOutEvents,
        totalDays: days,
    };
}

module.exports = { generateSyntheticData };
