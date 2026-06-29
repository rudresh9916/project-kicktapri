"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Footer from "@/components/Footer";

function ShoeIcon({ accent = "#C8FF00" }) {
  return (
    <svg viewBox="0 0 300 180" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="150" cy="165" rx="95" ry="11" fill="rgba(0,0,0,0.07)" />
      <path d="M55 135 Q55 150 80 154 L234 154 Q258 154 258 138 L258 128 Q258 115 234 111 L80 111 Q55 111 55 124 Z" fill="#111" />
      <path d="M62 115 L234 111 L242 127 L62 130 Z" fill="#E0E0E0" />
      <rect x="182" y="118" width="54" height="9" rx="4" fill={`${accent}88`} stroke={accent} strokeWidth="1" />
      <path d="M80 111 Q64 82 92 52 L172 36 Q214 28 238 52 Q258 73 255 111 Z" fill="#F0EDE6" />
      <path d="M108 83 Q136 62 192 68 Q216 72 240 84" stroke={accent} strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M80 111 Q62 92 65 70 Q73 47 92 37" fill="#E8E4DC" stroke="#CCC8BE" strokeWidth="1" />
      <line x1="112" y1="58" x2="188" y2="45" stroke="#222" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="113" y1="70" x2="187" y2="58" stroke="#222" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="115" y1="82" x2="188" y2="72" stroke="#222" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M228 52 L232 26 L240 28 L237 54 Z" fill={accent} />
    </svg>
  );
}

function ProductCard({ product, delay = 0 }) {
  const getBadge = (p) => {
    if (p.stock <= 5) return { label: "Rare", cls: "rare" };
    if (p.stock <= 15) return { label: "🔥 Hot", cls: "hot" };
    return null;
  };

  const badge = getBadge(product);
  const stockPct = Math.min(100, Math.round((product.stock / 60) * 100));

  return (
    <div
      className="pc"
      style={{ transitionDelay: `${delay}s`, "--stock": `${stockPct}%` }}
    >
      <div className="pc-img">
        {badge && <div className={`pc-badge ${badge.cls}`}>{badge.label}</div>}
        <ShoeIcon />
        <div className="pc-add">+</div>
      </div>
      <div className="pc-body">
        <div>
          <div className="pc-brand">{product.brand}</div>
          <div className="pc-name">{product.name}</div>
        </div>
        <div className="pc-price">
          <small>From</small>${product.price}
        </div>
      </div>
      <div className="pc-stock">
        <div className="pc-stock-fill" />
      </div>
    </div>
  );
}

function useIntersectionObserver() {
  const observerRef = useRef(null);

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
    document
      .querySelectorAll(".pc,.kpi,.score-item,.step,.pr-item")
      .forEach((el) => {
        el.classList.remove("vis");
        observerRef.current?.observe(el);
      });
  }, []);

  useEffect(() => {
    return () => observerRef.current?.disconnect();
  }, []);

  return runObserver;
}

const tickerItems = [
  "Nike Air Max 90", "Jordan Retro 1", "Yeezy 350 V2", "New Balance 550",
  "Asics Gel-Kayano", "Converse Chuck 70", "Puma Suede Classic", "Nike Air Force 1",
];

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const runObserver = useIntersectionObserver();

  useEffect(() => {
    Promise.all([
      fetch("/api/products").then((r) => r.json()),
      fetch("/api/analytics").then((r) => r.json()),
    ]).then(([prods, anData]) => {
      setProducts(Array.isArray(prods) ? prods : []);
      setAnalytics(Array.isArray(anData) ? anData : []);
      setTimeout(runObserver, 100);
    }).catch(() => { });
  }, [runObserver]);

  useEffect(() => {
    runObserver();
  }, [products, runObserver]);

  const topScores = analytics.slice(0, 3);

  const totalListings = products.length > 0 ? `${products.length}` : "8";
  const totalVolume = products.reduce((s, p) => s + p.price * p.stock, 0);

  return (
    <div>
      {/* HERO */}
      <section className="hero">
        <div className="hero-l">
          <div className="hero-eyebrow">AI-Powered Marketplace · Est. 2025</div>
          <h1 className="hero-h1">
            The<br />
            Future of<br />
            <span className="hl">Sneaker</span><br />
            <span className="outline">Commerce</span>
          </h1>
          <p className="hero-p">
            Discover, sell, and optimize your sneaker inventory with AI-driven
            intelligence. Built for the modern collector.
          </p>
          <div className="hero-btns">
            <Link href="/marketplace" className="btn btn-fill">
              <span>Browse Marketplace</span><i>→</i>
            </Link>
            <Link href="/dashboard" className="btn btn-ghost">
              <span>Seller Dashboard</span><i>↗</i>
            </Link>
          </div>
          <div className="hero-stats">
            <div>
              <span className="stat-n">{totalListings}</span>
              <span className="stat-l">Active Listings</span>
            </div>
            <div>
              <span className="stat-n">
                ${totalVolume > 1000 ? `${(totalVolume / 1000).toFixed(1)}K` : totalVolume}
              </span>
              <span className="stat-l">Total Volume</span>
            </div>
            <div>
              <span className="stat-n">98%</span>
              <span className="stat-l">Auth Rate</span>
            </div>
          </div>
        </div>
        <div className="hero-r">
          <div className="hero-shoe-wrap">
            <div className="rings">
              <div className="ring"><div className="ring-dot" /></div>
              <div className="ring" />
              <div className="ring" />
            </div>
            <svg className="hero-shoe" viewBox="0 0 500 300" fill="none" xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="250" cy="272" rx="155" ry="18" fill="rgba(0,0,0,0.07)" />
              <path d="M85 228 Q85 250 122 255 L398 255 Q435 255 435 235 L435 220 Q435 198 398 193 L122 193 Q85 193 85 213 Z" fill="#111" />
              <path d="M93 197 L398 193 L408 213 L93 218 Z" fill="#E5E5E5" />
              <rect x="308" y="203" width="82" height="12" rx="6" fill="rgba(200,255,0,.55)" stroke="rgba(200,255,0,.9)" strokeWidth="1" />
              <path d="M122 193 Q103 150 142 100 L262 80 Q322 70 372 100 Q410 130 408 193 Z" fill="#EEEAE2" />
              <path d="M162 158 Q202 120 282 130 Q322 135 365 155" stroke="#C8FF00" strokeWidth="3" fill="none" strokeLinecap="round" />
              <path d="M122 193 Q97 170 102 140 Q113 110 142 100" fill="#E5E0D8" stroke="#CCC8BE" strokeWidth="1" />
              <line x1="178" y1="130" x2="292" y2="115" stroke="#1A1A1A" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="178" y1="145" x2="288" y2="130" stroke="#1A1A1A" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="181" y1="160" x2="286" y2="149" stroke="#1A1A1A" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="184" y1="175" x2="292" y2="166" stroke="#1A1A1A" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M388 140 L394 100 L404 102 L400 142 Z" fill="#C8FF00" />
              <path d="M222 80 Q238 60 252 65 Q267 68 282 80 L262 116 L242 116 Z" fill="#E0DCD3" />
            </svg>
            <div className="shoe-info">
              <div>
                <div className="shoe-nm">Air Future Pro</div>
                <div className="shoe-br">Nike · Size US 10</div>
              </div>
              <div className="shoe-pr">
                <small>Starting from</small>
                <strong>$480</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TICKER */}
      <div className="ticker-wrap">
        <div className="ticker">
          {[...tickerItems, ...tickerItems].map((item, i) => (
            <div className="ti" key={i}>
              <span className="ti-dot" />
              {item}
            </div>
          ))}
        </div>
      </div>

      {/* FEATURED DROPS */}
      <section className="sec">
        <div className="sec-hdr">
          <div>
            <div className="sec-tag">Curated Drops</div>
            <h2 className="sec-h2">Featured<br />This Week</h2>
          </div>
          <Link href="/marketplace" className="sec-lnk">View all →</Link>
        </div>
        <div className="pgrid">
          {products.slice(0, 3).map((p, i) => (
            <ProductCard key={p.id} product={p} delay={i * 0.1} />
          ))}
          {products.length === 0 && (
            <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "60px 0" }}>
              <span className="loading-text">Loading products...</span>
            </div>
          )}
        </div>
      </section>

      {/* MARQUEE */}
      <div className="mq">
        <div className="mq-inner">
          {["Authenticated", "· Verified ·", "Premium Drops", "· Exclusive ·",
            "Authenticated", "· Verified ·", "Premium Drops", "· Exclusive ·",
            "Authenticated", "· Verified ·"].map((t, i) => (
              <span className="mq-item" key={i}>{t}</span>
            ))}
        </div>
      </div>

      {/* AI TEASER */}
      <section className="ai-sec">
        <div className="ai-inner">
          <div>
            <div className="sec-tag ai-tag">AI Intelligence Engine</div>
            <h2 className="ai-h2">
              Smart<br />Restocking<br /><em>Engine</em>
            </h2>
            <p className="ai-p">
              Our AI analyzes sales velocity, demand trends, and stock levels in
              real-time — giving sellers a precision score for every product so you
              never miss a sale.
            </p>
            <Link href="/dashboard/analytics" className="btn btn-fill">
              <span>Explore AI Dashboard</span><i>→</i>
            </Link>
          </div>
          <div className="score-list">
            {topScores.map((item) => (
              <div className="score-item" key={item.productId}>
                <div className="score-n">{item.priorityScore}</div>
                <div className="score-info-wrap">
                  <div className="score-nm">{item.productName}</div>
                  <div className="score-dt">
                    {item.priorityLabel} priority · {item.stock} in stock · {item.totalSales} sold
                  </div>
                  <div className="score-bar-bg">
                    <div className="score-bar-fg" style={{ width: `${item.priorityScore}%` }} />
                  </div>
                </div>
              </div>
            ))}
            {topScores.length === 0 && (
              <>
                <div className="score-item vis">
                  <div className="score-n">—</div>
                  <div className="score-info-wrap">
                    <div className="score-nm">Loading AI scores...</div>
                    <div className="score-dt">Analyzing inventory data</div>
                    <div className="score-bar-bg"><div className="score-bar-fg" style={{ width: "0%" }} /></div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="sec">
        <div className="sec-tag">Simple Process</div>
        <h2 className="sec-h2">How It<br />Works</h2>
        <div className="steps">
          <div className="step">
            <div className="step-n">01 / 03</div>
            <span className="step-icon">◈</span>
            <h3 className="step-h">List Your Pairs</h3>
            <p className="step-p">Upload photos, set price, add size variants. Authenticity verified automatically.</p>
          </div>
          <div className="step">
            <div className="step-n">02 / 03</div>
            <span className="step-icon">⊕</span>
            <h3 className="step-h">AI Optimizes</h3>
            <p className="step-p">The engine scores every product, flagging what needs restocking before you run out.</p>
          </div>
          <div className="step">
            <div className="step-n">03 / 03</div>
            <span className="step-icon">◎</span>
            <h3 className="step-h">Sell & Scale</h3>
            <p className="step-p">Customers discover your listings. Get paid instantly. Track every sale in detail.</p>
          </div>
        </div>
      </section>

      {/* SPLIT CTA */}
      <div className="split-cta">
        <div className="sc-l">
          <div>
            <div className="sc-label">For Customers</div>
            <h3 className="sc-h">Find Your<br />Next Grail</h3>
          </div>
          <Link href="/marketplace" className="btn-sc">Browse Collection →</Link>
        </div>
        <div className="sc-r">
          <div>
            <div className="sc-label" style={{ color: "rgba(0,0,0,.4)" }}>For Sellers</div>
            <h3 className="sc-h">Start Selling<br />Today</h3>
          </div>
          <Link href="/dashboard" className="btn-sc">Open Your Store →</Link>
        </div>
      </div>

      <Footer />
    </div>
  );
}
