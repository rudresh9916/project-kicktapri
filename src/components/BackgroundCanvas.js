"use client";
import { useEffect, useRef } from "react";

export default function BackgroundCanvas() {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        let W, H, particles = [], frame = 0, animId;

        function resize() {
            W = canvas.width = window.innerWidth;
            H = canvas.height = window.innerHeight;
        }

        function initParticles() {
            particles = [];
            const count = Math.floor((W * H) / 22000);
            for (let i = 0; i < count; i++) {
                particles.push({
                    x: Math.random() * W,
                    y: Math.random() * H,
                    vx: (Math.random() - 0.5) * 0.4,
                    vy: (Math.random() - 0.5) * 0.4,
                    r: Math.random() * 2 + 0.5,
                    opacity: Math.random() * 0.4 + 0.1,
                    pulse: Math.random() * Math.PI * 2,
                });
            }
        }

        function draw() {
            ctx.clearRect(0, 0, W, H);
            frame++;

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;
                p.pulse += 0.015;
                if (p.x < 0 || p.x > W) p.vx *= -1;
                if (p.y < 0 || p.y > H) p.vy *= -1;

                for (let j = i + 1; j < particles.length; j++) {
                    const q = particles[j];
                    const dx = p.x - q.x,
                        dy = p.y - q.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 160) {
                        const alpha = (1 - dist / 160) * 0.08;
                        ctx.strokeStyle = `rgba(12,12,12,${alpha})`;
                        ctx.lineWidth = 0.5;
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(q.x, q.y);
                        ctx.stroke();
                    }
                }

                const pOpacity = (Math.sin(p.pulse) * 0.15 + 0.25) * p.opacity;
                ctx.fillStyle = `rgba(12,12,12,${pOpacity})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fill();
            }

            // Subtle orbs
            const t = frame * 0.003;
            const orbs = [
                {
                    x: W * 0.2 + Math.sin(t) * W * 0.08,
                    y: H * 0.3 + Math.cos(t * 0.7) * H * 0.1,
                    r: 300,
                    c: "rgba(200,255,0,",
                },
                {
                    x: W * 0.8 + Math.cos(t * 0.6) * W * 0.06,
                    y: H * 0.6 + Math.sin(t * 0.9) * H * 0.1,
                    r: 250,
                    c: "rgba(0,71,255,",
                },
            ];
            orbs.forEach((o) => {
                const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
                g.addColorStop(0, o.c + ".05)");
                g.addColorStop(1, o.c + "0)");
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
                ctx.fill();
            });

            animId = requestAnimationFrame(draw);
        }

        resize();
        initParticles();
        draw();

        const handleResize = () => {
            resize();
            initParticles();
        };
        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("resize", handleResize);
            cancelAnimationFrame(animId);
        };
    }, []);

    return <canvas ref={canvasRef} id="bg-canvas" />;
}
