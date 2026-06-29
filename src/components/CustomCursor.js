"use client";
import { useEffect, useRef } from "react";

export default function CustomCursor() {
    const curRef = useRef(null);
    const ringRef = useRef(null);

    useEffect(() => {
        const cur = curRef.current;
        const ring = ringRef.current;
        if (!cur || !ring) return;

        let mx = 0, my = 0, rx = 0, ry = 0;
        let animId;

        const onMove = (e) => {
            mx = e.clientX;
            my = e.clientY;
            cur.style.left = mx + "px";
            cur.style.top = my + "px";
        };

        function animRing() {
            rx += (mx - rx) * 0.11;
            ry += (my - ry) * 0.11;
            ring.style.left = rx + "px";
            ring.style.top = ry + "px";
            animId = requestAnimationFrame(animRing);
        }

        const addBig = () => document.body.classList.add("cursor-big");
        const removeBig = () => document.body.classList.remove("cursor-big");

        function attachCursorListeners() {
            document.querySelectorAll("a,button,select,.qa-item,.pc,.db-nav-item,.filter-pill,.btn-sc").forEach((el) => {
                el.addEventListener("mouseenter", addBig);
                el.addEventListener("mouseleave", removeBig);
            });
        }

        document.addEventListener("mousemove", onMove);
        animRing();
        attachCursorListeners();

        // Re-attach on DOM changes
        const observer = new MutationObserver(() => {
            attachCursorListeners();
        });
        observer.observe(document.body, { childList: true, subtree: true });

        return () => {
            document.removeEventListener("mousemove", onMove);
            cancelAnimationFrame(animId);
            observer.disconnect();
        };
    }, []);

    return (
        <>
            <div ref={curRef} id="cur" />
            <div ref={ringRef} id="cur-ring" />
        </>
    );
}
