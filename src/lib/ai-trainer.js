/**
 * AI Model Trainer — Gradient Descent
 *
 * Trains the priority scoring model using synthetic data.
 * Adjusts velocity, urgency, and trend weights to minimize
 * prediction error over 10 epochs.
 */

const { generateSyntheticData } = require("@/lib/ai-simulator");

/**
 * Train the AI model using gradient descent.
 *
 * @param {object} [db] — optional database handle to save weights
 * @returns {{ epochHistory: Array, finalWeights: object }}
 */
function trainModel(db) {
    const syntheticData = generateSyntheticData();
    const examples = syntheticData.trainingExamples;

    // Starting weights
    let wV = 0.40; // velocity weight
    let wU = 0.35; // urgency weight
    let wT = 0.25; // trend weight

    const learningRate = 0.01;
    const epochs = 10;
    const epochHistory = [];

    for (let epoch = 1; epoch <= epochs; epoch++) {
        let totalError = 0;
        let correctCount = 0;

        // Gradient accumulators
        let gradV = 0;
        let gradU = 0;
        let gradT = 0;

        for (const example of examples) {
            const { velocity, urgency, trend } = example.features;
            const trueScore = example.truePriority;

            // Forward pass — predicted score
            const predicted = Math.min(100, Math.max(0, Math.round(
                velocity * wV + urgency * wU + trend * wT
            )));

            // Error
            const error = predicted - trueScore;
            totalError += error * error; // MSE

            // Check accuracy (within 15 points = accurate)
            if (Math.abs(error) <= 15) {
                correctCount++;
            }

            // Compute gradients (partial derivatives of MSE)
            gradV += 2 * error * velocity / examples.length;
            gradU += 2 * error * urgency / examples.length;
            gradT += 2 * error * trend / examples.length;
        }

        // Update weights via gradient descent
        wV -= learningRate * gradV;
        wU -= learningRate * gradU;
        wT -= learningRate * gradT;

        // Clamp weights to stay positive and sum to approximately 1
        wV = Math.max(0.05, wV);
        wU = Math.max(0.05, wU);
        wT = Math.max(0.05, wT);

        // Normalize so weights sum to 1
        const total = wV + wU + wT;
        wV = wV / total;
        wU = wU / total;
        wT = wT / total;

        const mse = totalError / examples.length;
        const accuracy = Math.round((correctCount / examples.length) * 100);

        epochHistory.push({
            epoch,
            weights: {
                velocity: parseFloat(wV.toFixed(4)),
                urgency: parseFloat(wU.toFixed(4)),
                trend: parseFloat(wT.toFixed(4)),
            },
            mse: parseFloat(mse.toFixed(2)),
            accuracy,
            correctCount,
            totalExamples: examples.length,
        });
    }

    const finalWeights = {
        velocity: parseFloat(wV.toFixed(4)),
        urgency: parseFloat(wU.toFixed(4)),
        trend: parseFloat(wT.toFixed(4)),
    };

    // Save to database if available
    if (db) {
        try {
            db.prepare(`
                INSERT INTO ai_weights (velocity_weight, urgency_weight, trend_weight, accuracy, epoch)
                VALUES (?, ?, ?, ?, ?)
            `).run(
                finalWeights.velocity,
                finalWeights.urgency,
                finalWeights.trend,
                epochHistory[epochHistory.length - 1].accuracy,
                epochs
            );
        } catch (e) {
            console.error("Failed to save AI weights:", e);
        }
    }

    return {
        epochHistory,
        finalWeights,
        trainingStats: {
            totalExamples: examples.length,
            startAccuracy: epochHistory[0].accuracy,
            finalAccuracy: epochHistory[epochHistory.length - 1].accuracy,
            totalEpochs: epochs,
        },
    };
}

module.exports = { trainModel };
