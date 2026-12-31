import React, { useEffect, useRef, useState } from "react";
import "./App.css";

const CONFIG = {
  greeting: "A BEAUTIFUL NEW BEGINNING",
  headline: "HAPPY NEW YEAR!",
  blessing: "🙏 May Lord Jagannath Bless You!",
  message:
    "May this year bring you endless smiles, beautiful memories, good health and success in everything you do.",
  footer: "With Lots of Love & Warm Wishes",
  senderName: "Someone Special ❤️",
  senderWish: "Sending you a big hug and a happy new year!",
  secret: "Dost, tumhari smile hi sabse badi jeet hai! 😄",
};

const COLORS = ["#f0abfc", "#c084fc", "#fde68a", "#ffffff", "#a78bfa", "#fb7185"];
const EMOJIS = ["🎉", "🥳", "✨", "💜", "🎊", "😄"];

function App() {
  const canvasRef = useRef(null);
  const burstsRef = useRef([]);
  const [revealed, setRevealed] = useState(false);
  const [tapCount, setTapCount] = useState(0);
  const [floaters, setFloaters] = useState([]);

  const now = new Date();
  const currentYear = now.getFullYear() + (now.getMonth() === 11 ? 1 : 0);

  // Light confetti canvas: runs only while the tab is visible
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let pieces = [];
    let raf;

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const tick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      pieces = pieces.filter((p) => p.y < window.innerHeight + 20 && p.life > 0);
      for (const p of pieces) {
        p.x += Math.sin(p.y / 40) * 0.5 + p.drift;
        p.y += p.vy;
        p.rot += 0.04;
        p.life -= 0.0006;
        ctx.save();
        ctx.globalAlpha = Math.max(p.life, 0);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
        ctx.restore();
      }

      burstsRef.current = burstsRef.current.filter((b) => b.sparks.length);
      for (const b of burstsRef.current) {
        b.sparks = b.sparks.filter((s) => s.life > 0);
        for (const s of b.sparks) {
          s.x += s.vx;
          s.y += s.vy;
          s.vx *= 0.94;
          s.vy *= 0.94;
          s.life -= 0.022;
          ctx.globalAlpha = Math.max(s.life, 0);
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };

    const spawnTimer = setInterval(() => {
      if (document.hidden || pieces.length > 70) return;
      pieces.push({
        x: Math.random() * window.innerWidth,
        y: -10,
        vy: Math.random() * 1 + 0.7,
        drift: (Math.random() - 0.5) * 0.6,
        size: Math.random() * 4 + 3,
        rot: Math.random() * Math.PI,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        life: 1,
      });
    }, 180);

    // Expose a burst function for taps
    canvas.__addBurst = (x, y) => {
      const sparks = Array.from({ length: 28 }, (_, i) => {
        const a = (Math.PI * 2 * i) / 28 + Math.random() * 0.2;
        const sp = Math.random() * 3 + 2.5;
        return {
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 1,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
        };
      });
      burstsRef.current.push({ sparks });
    };

    tick();

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(spawnTimer);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const celebrate = (e) => {
    const x = e.clientX ?? window.innerWidth / 2;
    const y = e.clientY ?? window.innerHeight / 2;
    canvasRef.current?.__addBurst?.(x, y);

    const emoji = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    const id = Date.now() + Math.random();
    setFloaters((f) => [...f, { id, emoji, x, y }]);
    setTimeout(() => setFloaters((f) => f.filter((o) => o.id !== id)), 1200);

    setTapCount((c) => c + 1);
    if (!revealed) setRevealed(true);
  };

  return (
    <div className="App">
      <canvas ref={canvasRef} className="confetti" />
      <div className="glow glow-one" />
      <div className="glow glow-two" />
      <div className="stars" />

      <main className="celebration-card">
        <div className="crown-row">
          <span className="crown">👑</span>
        </div>

        <p className="greeting">{CONFIG.greeting}</p>

        <div className="year">{currentYear}</div>

        <h1 className="wish">{CONFIG.headline}</h1>

        <div className="divider" />

        <p className="blessing">{CONFIG.blessing}</p>
        <p className="message">{CONFIG.message}</p>

        <button className="celebrate-btn" onClick={celebrate}>
          🎁 Tap to celebrate{tapCount > 0 ? ` (${tapCount})` : ""}
        </button>

        <div className={`secret ${revealed ? "show" : ""}`}>
          {CONFIG.secret}
        </div>

        <p className="footer-text">{CONFIG.footer}</p>
        <p className="sender-name">{CONFIG.senderName}</p>
        <p className="sender-wish">{CONFIG.senderWish}</p>
      </main>

      {floaters.map((f) => (
        <span
          key={f.id}
          className="floater"
          style={{ left: f.x, top: f.y }}
        >
          {f.emoji}
        </span>
      ))}
    </div>
  );
}

export default App;