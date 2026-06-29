"use client";
import { useState, useEffect, useRef, useCallback } from "react";

const DEFAULT_WEIGHTS = { velocity: 0.40, urgency: 0.35, trend: 0.25 };

export default function AnalyticsPage() {
    const [rankings, setRankings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentWeights, setCurrentWeights] = useState(null);
    const [engagement, setEngagement] = useState([]);
    const observerRef = useRef(null);

    // Training demo state
    const [phase, setPhase] = useState("idle"); // idle | running | done
    const [steps, setSteps] = useState([]);
    const [beforeScores, setBeforeScores] = useState([]);
    const [afterScores, setAfterScores] = useState([]);
    const [trainResult, setTrainResult] = useState(null);
    const [liveEpochs, setLiveEpochs] = useState([]);
    const chartRef = useRef(null);
    const weightsChartRef = useRef(null);

    useEffect(() => {
        loadData();
        // Load BEFORE scores on mount so table is always visible
        fetch("/api/analytics").then(r => r.json()).then(data => {
            setBeforeScores(Array.isArray(data) ? data : []);
        }).catch(() => {});
    }, []);

    function loadData() {
        setLoading(true);
        Promise.all([
            fetch("/api/analytics").then((r) => r.json()),
            fetch("/api/ai/weights").then((r) => r.json()),
            fetch("/api/events").then((r) => r.json()),
        ])
            .then(([data, weights, events]) => {
                setRankings(Array.isArray(data) ? data : []);
                setCurrentWeights(weights);
                setEngagement(Array.isArray(events) ? events : []);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }

    const runObserver = useCallback(() => {
        if (observerRef.current) observerRef.current.disconnect();
        observerRef.current = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => {
                    if (e.isIntersecting) {
                        e.target.classList.add("vis");
                        observerRef.current?.unobserve(e.target);
                    }
                });
            },
            { threshold: 0.12 }
        );
        document.querySelectorAll(".pr-item, .kpi").forEach((el) => {
            el.classList.remove("vis");
            observerRef.current?.observe(el);
        });
    }, []);

    useEffect(() => {
        if (!loading) setTimeout(runObserver, 100);
    }, [loading, runObserver]);

    // ──────────────────────────────────────────────────────────────
    // TRAINING DEMO — step-by-step animated simulation
    // ──────────────────────────────────────────────────────────────
    async function runTrainingDemo() {
        setPhase("running");
        setSteps([]);
        setTrainResult(null);
        setAfterScores([]);
        setLiveEpochs([]);

        // Reset weights first so BEFORE uses defaults
        await fetch("/api/ai/weights", { method: "DELETE" });

        // Capture BEFORE scores using default weights
        const beforeRes = await fetch("/api/analytics").then((r) => r.json());
        setBeforeScores(Array.isArray(beforeRes) ? beforeRes : []);

        const addStep = (text) => {
            return new Promise((resolve) => {
                setSteps((prev) => [...prev, { text, status: "done" }]);
                setTimeout(resolve, 800);
            });
        };

        // Step 1
        await addStep("Generating 90 days of synthetic sales data...");

        // Step 2
        await addStep("Initializing weights V=0.40  U=0.35  T=0.25...");

        // Call actual training API
        const trainRes = await fetch("/api/ai/train").then((r) => r.json());

        // Steps 3-12: animate epochs AND draw charts progressively
        if (trainRes.epochHistory) {
            for (let i = 0; i < trainRes.epochHistory.length; i++) {
                const ep = trainRes.epochHistory[i];
                const w = ep.weights;
                const partialEpochs = trainRes.epochHistory.slice(0, i + 1);
                setLiveEpochs(partialEpochs);
                await addStep(
                    `Epoch ${ep.epoch} of 10 — V=${(w.velocity * 100).toFixed(1)}%  U=${(w.urgency * 100).toFixed(1)}%  T=${(w.trend * 100).toFixed(1)}%  •  Accuracy: ${ep.accuracy}%`
                );
            }
        }

        setTrainResult(trainRes);

        // Fetch updated rankings with new weights
        const afterRes = await fetch("/api/analytics").then((r) => r.json());
        setAfterScores(Array.isArray(afterRes) ? afterRes : []);
        setRankings(Array.isArray(afterRes) ? afterRes : []);

        const newWeights = await fetch("/api/ai/weights").then((r) => r.json());
        setCurrentWeights(newWeights);

        setPhase("done");
        setTimeout(runObserver, 200);
    }

    // Reset weights to defaults
    async function resetWeights() {
        await fetch("/api/ai/weights", { method: "DELETE" });
        setPhase("idle");
        setSteps([]);
        setTrainResult(null);
        setAfterScores([]);
        setLiveEpochs([]);
        // Reload data + before scores with defaults
        loadData();
        const freshData = await fetch("/api/analytics").then(r => r.json());
        setBeforeScores(Array.isArray(freshData) ? freshData : []);
    }

    // Draw live charts whenever liveEpochs updates
    useEffect(() => {
        if (liveEpochs.length > 0) {
            drawAccuracyChart({ epochHistory: liveEpochs });
            drawWeightsChart({ epochHistory: liveEpochs });
        }
    }, [liveEpochs]);

    // ──────────────────────────────────────────────────────────────
    // CHART DRAWING
    // ──────────────────────────────────────────────────────────────
    function drawAccuracyChart(result) {
        const canvas = chartRef.current;
        if (!canvas || !result) return;
        const ctx = canvas.getContext("2d");
        const W = canvas.offsetWidth;
        const H = canvas.offsetHeight;
        canvas.width = W * 2;
        canvas.height = H * 2;
        ctx.scale(2, 2);

        const epochs = result.epochHistory;
        const pad = { top: 30, right: 30, bottom: 40, left: 50 };
        const plotW = W - pad.left - pad.right;
        const plotH = H - pad.top - pad.bottom;

        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = "rgba(12, 12, 12, 0.03)";
        ctx.fillRect(0, 0, W, H);

        // Grid lines
        ctx.strokeStyle = "rgba(12, 12, 12, 0.08)";
        ctx.lineWidth = 0.5;
        for (let i = 0; i <= 5; i++) {
            const y = pad.top + (plotH / 5) * i;
            ctx.beginPath();
            ctx.moveTo(pad.left, y);
            ctx.lineTo(W - pad.right, y);
            ctx.stroke();
        }

        // Y-axis labels
        ctx.fillStyle = "#888580";
        ctx.font = "500 9px 'Space Mono', monospace";
        ctx.textAlign = "right";
        for (let i = 0; i <= 5; i++) {
            const val = 100 - i * 20;
            const y = pad.top + (plotH / 5) * i;
            ctx.fillText(`${val}%`, pad.left - 8, y + 3);
        }

        // X-axis labels
        ctx.textAlign = "center";
        for (let i = 0; i < epochs.length; i++) {
            const x = pad.left + (plotW / (epochs.length - 1)) * i;
            ctx.fillText(`E${epochs[i].epoch}`, x, H - pad.bottom + 18);
        }

        // Fill area under accuracy line
        const gradient = ctx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
        gradient.addColorStop(0, "rgba(200, 255, 0, 0.3)");
        gradient.addColorStop(1, "rgba(200, 255, 0, 0)");

        ctx.beginPath();
        epochs.forEach((ep, i) => {
            const x = pad.left + (plotW / (epochs.length - 1)) * i;
            const y = pad.top + plotH - (ep.accuracy / 100) * plotH;
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
        ctx.lineTo(pad.left + plotW, pad.top + plotH);
        ctx.lineTo(pad.left, pad.top + plotH);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();

        // Accuracy line
        ctx.beginPath();
        epochs.forEach((ep, i) => {
            const x = pad.left + (plotW / (epochs.length - 1)) * i;
            const y = pad.top + plotH - (ep.accuracy / 100) * plotH;
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
        ctx.strokeStyle = "#C8FF00";
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Dots
        epochs.forEach((ep, i) => {
            const x = pad.left + (plotW / (epochs.length - 1)) * i;
            const y = pad.top + plotH - (ep.accuracy / 100) * plotH;
            ctx.fillStyle = "#C8FF00";
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#0C0C0C";
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
            if (i === epochs.length - 1) {
                ctx.fillStyle = "#C8FF00";
                ctx.font = "700 11px 'Syne', sans-serif";
                ctx.textAlign = "center";
                ctx.fillText(`${ep.accuracy}%`, x, y - 12);
            }
        });
    }

    function drawWeightsChart(result) {
        const canvas = weightsChartRef.current;
        if (!canvas || !result) return;
        const ctx = canvas.getContext("2d");
        const W = canvas.offsetWidth;
        const H = canvas.offsetHeight;
        canvas.width = W * 2;
        canvas.height = H * 2;
        ctx.scale(2, 2);

        const epochs = result.epochHistory;
        const pad = { top: 25, right: 30, bottom: 40, left: 50 };
        const plotW = W - pad.left - pad.right;
        const plotH = H - pad.top - pad.bottom;

        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = "rgba(12, 12, 12, 0.03)";
        ctx.fillRect(0, 0, W, H);

        // Grid
        ctx.strokeStyle = "rgba(12, 12, 12, 0.08)";
        ctx.lineWidth = 0.5;
        for (let i = 0; i <= 4; i++) {
            const y = pad.top + (plotH / 4) * i;
            ctx.beginPath();
            ctx.moveTo(pad.left, y);
            ctx.lineTo(W - pad.right, y);
            ctx.stroke();
        }

        // Y-axis (weight %)
        ctx.fillStyle = "#888580";
        ctx.font = "500 9px 'Space Mono', monospace";
        ctx.textAlign = "right";
        for (let i = 0; i <= 4; i++) {
            const val = 60 - i * 15;
            const y = pad.top + (plotH / 4) * i;
            ctx.fillText(`${val}%`, pad.left - 8, y + 3);
        }

        // X-axis
        ctx.textAlign = "center";
        for (let i = 0; i < epochs.length; i++) {
            const x = pad.left + (plotW / (epochs.length - 1)) * i;
            ctx.fillText(`E${epochs[i].epoch}`, x, H - pad.bottom + 18);
        }

        const lines = [
            { key: "velocity", color: "#C8FF00", label: "Velocity" },
            { key: "urgency", color: "#FF6B35", label: "Urgency" },
            { key: "trend", color: "#4ECDC4", label: "Trend" },
        ];

        // Draw each weight line
        lines.forEach(({ key, color }) => {
            ctx.beginPath();
            epochs.forEach((ep, i) => {
                const x = pad.left + (plotW / (epochs.length - 1)) * i;
                const wVal = ep.weights[key] * 100;
                const y = pad.top + plotH - ((wVal / 60) * plotH);
                i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
            });
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.stroke();

            // End dot
            const lastEp = epochs[epochs.length - 1];
            const lx = pad.left + plotW;
            const ly = pad.top + plotH - ((lastEp.weights[key] * 100 / 60) * plotH);
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(lx, ly, 4, 0, Math.PI * 2);
            ctx.fill();
        });

        // Legend
        let legendX = pad.left + 8;
        const legendY = pad.top + 6;
        lines.forEach(({ label, color }) => {
            ctx.fillStyle = color;
            ctx.fillRect(legendX, legendY, 12, 3);
            ctx.fillStyle = "#888580";
            ctx.font = "500 8px 'Space Mono', monospace";
            ctx.textAlign = "left";
            ctx.fillText(label, legendX + 16, legendY + 4);
            legendX += 72;
        });
    }

    // ──────────────────────────────────────────────────────────────
    // HELPERS
    // ──────────────────────────────────────────────────────────────
    const criticalCount = rankings.filter((r) => r.priorityLabel === "Critical").length;
    const highCount = rankings.filter((r) => r.priorityLabel === "High").length;
    const avgScore = rankings.length
        ? Math.round(rankings.reduce((s, r) => s + r.priorityScore, 0) / rankings.length)
        : 0;

    const getPriorityClass = (label) => {
        switch (label) {
            case "Critical": return "critical";
            case "High": return "high";
            case "Medium": return "medium";
            default: return "low";
        }
    };

    const getRestockSuggestion = (item) => {
        if (item.priorityScore >= 75) return Math.ceil(item.totalSales * 1.5 - item.stock);
        if (item.priorityScore >= 50) return Math.ceil(item.totalSales - item.stock);
        if (item.priorityScore >= 25) return Math.max(0, Math.ceil(item.totalSales * 0.5 - item.stock));
        return 0;
    };

    const getReasonText = (item) => {
        if (item.priorityScore >= 75) return `High velocity · critically low stock · rising trend`;
        if (item.priorityScore >= 50) return `Moderate velocity · low stock`;
        if (item.priorityScore >= 25) return `Moderate velocity · adequate stock`;
        return `Low velocity · good stock level`;
    };

    // Score change arrow
    function getScoreChange(productId) {
        if (!beforeScores.length || !afterScores.length) return null;
        const before = beforeScores.find((b) => b.productId === productId);
        const after = afterScores.find((a) => a.productId === productId);
        if (!before || !after) return null;
        const diff = after.priorityScore - before.priorityScore;
        if (diff === 0) return null;
        return diff;
    }

    if (loading) {
        return (
            <div className="loading-screen">
                <span className="loading-text">Analyzing inventory data...</span>
            </div>
        );
    }

    return (
        <div className="analytics-wrap">
            <div className="an-header">
                <div className="an-badge">AI Powered</div>
                <h1 className="an-title">
                    AI Priority<br />Analytics
                </h1>
                <p className="an-desc">
                    Smart inventory scoring based on sales velocity, stock levels, and demand
                    trends. Higher scores indicate products needing immediate attention.
                </p>
            </div>

            {/* KPIs */}
            <div className="an-kpis">
                <div className="an-kpi">
                    <div className="an-kpi-val">{avgScore}</div>
                    <div className="an-kpi-label">Avg Priority Score</div>
                    <div className="an-kpi-sub">Out of 100</div>
                </div>
                <div className="an-kpi">
                    <div className={`an-kpi-val ${criticalCount > 0 ? "critical" : ""}`}>
                        {criticalCount}
                    </div>
                    <div className="an-kpi-label">Critical Priority</div>
                    <div className="an-kpi-sub">Score ≥ 80</div>
                </div>
                <div className="an-kpi">
                    <div className={`an-kpi-val ${highCount > 0 ? "high" : ""}`}>
                        {highCount}
                    </div>
                    <div className="an-kpi-label">High Priority</div>
                    <div className="an-kpi-sub">Score ≥ 60</div>
                </div>
                <div className="an-kpi">
                    <div className="an-kpi-val">{rankings.length}</div>
                    <div className="an-kpi-label">Products Analyzed</div>
                    <div className="an-kpi-sub">Total inventory</div>
                </div>
            </div>

            {/* Methodology — dynamic weights */}
            <div className="method-wrap">
                <div className="method-item">
                    <div className="method-pct">
                        {currentWeights ? `${Math.round(currentWeights.velocity * 100)}%` : "40%"}
                    </div>
                    <div className="method-label">Sales Velocity</div>
                    <div className="method-desc">Frequency of sales in 30-day window</div>
                </div>
                <div className="method-item">
                    <div className="method-pct">
                        {currentWeights ? `${Math.round(currentWeights.urgency * 100)}%` : "35%"}
                    </div>
                    <div className="method-label">Stock Urgency</div>
                    <div className="method-desc">Remaining stock vs. demand rate</div>
                </div>
                <div className="method-item">
                    <div className="method-pct">
                        {currentWeights ? `${Math.round(currentWeights.trend * 100)}%` : "25%"}
                    </div>
                    <div className="method-label">Demand Trend</div>
                    <div className="method-desc">Recent vs. older sales momentum</div>
                </div>
            </div>

            {/* ═══════════════════════════════════════════════════════════
                TRAINING DEMO SECTION — THE BIG VISUAL
               ═══════════════════════════════════════════════════════════ */}
            <div className="train-panel">
                <div className="train-header">
                    <div>
                        <div className="train-badge">Gradient Descent</div>
                        <div className="train-title">Training Simulation</div>
                        <div className="train-desc">
                            Run a 90-day synthetic sales simulation to optimize AI weights using gradient descent.
                            Watch every step of the process live.
                        </div>
                    </div>
                    <div style={{ display: "flex", gap: 10, flexShrink: 0 }}>
                        {phase === "done" && (
                            <button className="btn btn-ghost train-btn" onClick={resetWeights}>
                                <span>Reset to Defaults</span>
                            </button>
                        )}
                        <button
                            className="btn btn-fill train-btn"
                            onClick={runTrainingDemo}
                            disabled={phase === "running"}
                        >
                            <span>
                                {phase === "running" ? "Training..." : "Run Training Simulation"}
                            </span>
                        </button>
                    </div>
                </div>

                {/* ── BEFORE TABLE ── */}
                {beforeScores.length > 0 && (
                    <div className="train-before">
                        <div className="train-section-label">
                            <span className="train-label-dot before"></span>
                            Before Training — Default Weights (V=40% U=35% T=25%)
                        </div>
                        <table className="db-table train-products-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Product</th>
                                    <th>Stock</th>
                                    <th>Sales</th>
                                    <th>Priority Score</th>
                                    <th>Level</th>
                                </tr>
                            </thead>
                            <tbody>
                                {beforeScores.map((item, i) => (
                                    <tr key={item.productId}>
                                        <td className="td-rank">{i + 1}</td>
                                        <td className="td-name">
                                            <div>
                                                <div>{item.productName}</div>
                                                <div className="td-brand">{item.brand}</div>
                                            </div>
                                        </td>
                                        <td>{item.stock}</td>
                                        <td>{item.totalSales}</td>
                                        <td>
                                            <div className="td-score-bar">
                                                <span className="td-score-val">{item.priorityScore}</span>
                                                <div className="td-score-track">
                                                    <div
                                                        className={`td-score-fill ${getPriorityClass(item.priorityLabel)}`}
                                                        style={{ width: `${item.priorityScore}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`pr-level-badge ${getPriorityClass(item.priorityLabel)}`}>
                                                {item.priorityLabel}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* ── LIVE TRAINING STEPS ── */}
                {steps.length > 0 && (
                    <div className="train-steps">
                        <div className="train-section-label">
                            <span className="train-label-dot active"></span>
                            Training Log
                        </div>
                        <div className="train-log">
                            {steps.map((step, i) => (
                                <div className="train-log-line" key={i}>
                                    <span className="train-log-idx">[{i + 1}]</span>
                                    <span className="train-log-text">{step.text}</span>
                                    <span className="train-log-check">✓</span>
                                </div>
                            ))}
                            {phase === "running" && (
                                <div className="train-log-line train-log-spinner">
                                    <span className="train-spinner"></span>
                                    <span className="train-log-text">Processing...</span>
                                </div>
                            )}
                        </div>

                        {/* Progress bar */}
                        <div className="train-progress">
                            <div className="train-progress-label">
                                {phase === "running"
                                    ? `Training... ${Math.min(steps.length, 12)} / 12 steps`
                                    : "Training Complete ✓"}
                            </div>
                            <div className="train-progress-bar-bg">
                                <div
                                    className="train-progress-bar-fg"
                                    style={{ width: `${(Math.min(steps.length, 12) / 12) * 100}%` }}
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* ── CHARTS (live during training + after) ── */}
                {(liveEpochs.length > 0 || (phase === "done" && trainResult)) && (
                    <div className="train-results">
                        <div className="train-charts-grid">
                            {/* Accuracy Chart */}
                            <div className="train-chart-wrap">
                                <div className="train-chart-title">Accuracy Over Epochs</div>
                                <div className="train-chart-container">
                                    <canvas ref={chartRef} className="train-chart" />
                                </div>
                            </div>

                            {/* Weights Chart */}
                            <div className="train-chart-wrap">
                                <div className="train-chart-title">Weight Shifts Over Epochs</div>
                                <div className="train-chart-container">
                                    <canvas ref={weightsChartRef} className="train-chart" />
                                </div>
                            </div>
                        </div>

                        {/* Learned Weights Display — only after training completes */}
                        {phase === "done" && trainResult && (
                        <>
                        <div className="train-learned-weights">
                            <div className="train-section-label">
                                <span className="train-label-dot done"></span>
                                Learned Weights
                            </div>
                            <div className="train-weights-display">
                                <div className="train-weight-card">
                                    <div className="train-weight-value">
                                        {(trainResult.finalWeights.velocity * 100).toFixed(1)}%
                                    </div>
                                    <div className="train-weight-name">Velocity</div>
                                    <div className={`train-weight-delta ${trainResult.finalWeights.velocity > DEFAULT_WEIGHTS.velocity ? "up" : "down"}`}>
                                        {((trainResult.finalWeights.velocity - DEFAULT_WEIGHTS.velocity) * 100).toFixed(1)}%
                                    </div>
                                </div>
                                <div className="train-weight-card">
                                    <div className="train-weight-value urgency-color">
                                        {(trainResult.finalWeights.urgency * 100).toFixed(1)}%
                                    </div>
                                    <div className="train-weight-name">Urgency</div>
                                    <div className={`train-weight-delta ${trainResult.finalWeights.urgency > DEFAULT_WEIGHTS.urgency ? "up" : "down"}`}>
                                        {((trainResult.finalWeights.urgency - DEFAULT_WEIGHTS.urgency) * 100).toFixed(1)}%
                                    </div>
                                </div>
                                <div className="train-weight-card">
                                    <div className="train-weight-value trend-color">
                                        {(trainResult.finalWeights.trend * 100).toFixed(1)}%
                                    </div>
                                    <div className="train-weight-name">Trend</div>
                                    <div className={`train-weight-delta ${trainResult.finalWeights.trend > DEFAULT_WEIGHTS.trend ? "up" : "down"}`}>
                                        {((trainResult.finalWeights.trend - DEFAULT_WEIGHTS.trend) * 100).toFixed(1)}%
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Accuracy Improvement Summary */}
                        <div className="train-summary">
                            Model trained on <strong>{trainResult.trainingStats.totalExamples}</strong> synthetic examples over{" "}
                            <strong>{trainResult.trainingStats.totalEpochs}</strong> epochs.
                            Accuracy improved from <strong>{trainResult.trainingStats.startAccuracy}%</strong> →{" "}
                            <strong>{trainResult.trainingStats.finalAccuracy}%</strong>.
                        </div>

                        {/* ── AFTER TABLE ── */}
                        {afterScores.length > 0 && (
                            <div className="train-after">
                                <div className="train-section-label">
                                    <span className="train-label-dot done"></span>
                                    After Training — Optimized Weights
                                </div>
                                <table className="db-table train-products-table">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Product</th>
                                            <th>Stock</th>
                                            <th>Sales</th>
                                            <th>Priority Score</th>
                                            <th>Change</th>
                                            <th>Level</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {afterScores.map((item, i) => {
                                            const change = getScoreChange(item.productId);
                                            return (
                                                <tr key={item.productId}>
                                                    <td className="td-rank">{i + 1}</td>
                                                    <td className="td-name">
                                                        <div>
                                                            <div>{item.productName}</div>
                                                            <div className="td-brand">{item.brand}</div>
                                                        </div>
                                                    </td>
                                                    <td>{item.stock}</td>
                                                    <td>{item.totalSales}</td>
                                                    <td>
                                                        <div className="td-score-bar">
                                                            <span className="td-score-val">{item.priorityScore}</span>
                                                            <div className="td-score-track">
                                                                <div
                                                                    className={`td-score-fill ${getPriorityClass(item.priorityLabel)}`}
                                                                    style={{ width: `${item.priorityScore}%` }}
                                                                />
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        {change !== null ? (
                                                            <span className={`score-change ${change > 0 ? "up" : "down"}`}>
                                                                {change > 0 ? "▲" : "▼"} {Math.abs(change)}
                                                            </span>
                                                        ) : (
                                                            <span className="score-change neutral">—</span>
                                                        )}
                                                    </td>
                                                    <td>
                                                        <span className={`pr-level-badge ${getPriorityClass(item.priorityLabel)}`}>
                                                            {item.priorityLabel}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                        </>
                        )}
                    </div>
                )}
            </div>

            {/* Priority Rankings */}
            <div className="priority-title">Priority Rankings</div>
            <div className="pr-list">
                {rankings.map((item) => {
                    const cls = getPriorityClass(item.priorityLabel);
                    const restock = getRestockSuggestion(item);
                    return (
                        <div className="pr-item" key={item.productId}>
                            <div className={`pr-score-badge ${cls}`}>
                                {item.priorityScore}
                            </div>
                            <div>
                                <div className="pr-name">{item.productName}</div>
                                <div className="pr-reason">{getReasonText(item)}</div>
                                <div className="pr-bar-bg">
                                    <div
                                        className={`pr-bar-fg ${cls}`}
                                        style={{ width: `${item.priorityScore}%` }}
                                    />
                                </div>
                            </div>
                            <div className="pr-restock">
                                <div className="pr-restock-n">
                                    {restock > 0 ? `+${restock}` : "0"}
                                </div>
                                <div className="pr-restock-l">Units to restock</div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Customer Engagement */}
            {engagement.length > 0 && (
                <div className="engage-section">
                    <div className="priority-title" style={{ marginTop: 48 }}>Customer Engagement</div>
                    <div className="engage-desc">Real customer interaction data — feeds into AI as a 4th signal of demand.</div>
                    <div className="db-table-wrap">
                        <table className="db-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Views</th>
                                    <th>Wishlists</th>
                                    <th>Cart Adds</th>
                                </tr>
                            </thead>
                            <tbody>
                                {engagement
                                    .filter((e) => e.views > 0 || e.wishlists > 0 || e.carts > 0)
                                    .map((e) => (
                                        <tr key={e.product_id}>
                                            <td className="td-name">
                                                <div>
                                                    <div>{e.product_name}</div>
                                                    <div className="td-brand">{e.brand}</div>
                                                </div>
                                            </td>
                                            <td>{e.views || 0}</td>
                                            <td>{e.wishlists || 0}</td>
                                            <td>{e.carts || 0}</td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
