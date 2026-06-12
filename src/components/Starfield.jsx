import { useEffect, useRef } from "react";

/**
 * 增强版 Canvas 动态星空
 *   - 3 层视差星星（随鼠标微移动）
 *   - 动态星云光晕
 *   - 流星
 *   - 可选的"回响脉冲"波纹
 */
export default function Starfield() {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let animationId;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    // === 3 层星星（不同视差值） ===
    const layers = [
      { stars: [], parallax: 4, count: 180, minR: 0.3, maxR: 1.0, opacity: 0.35 },
      { stars: [], parallax: 8, count: 80, minR: 0.6, maxR: 2.0, opacity: 0.5 },
      { stars: [], parallax: 15, count: 25, minR: 1.0, maxR: 3.2, opacity: 0.7 },
    ];

    layers.forEach((layer) => {
      for (let i = 0; i < layer.count; i++) {
        layer.stars.push({
          baseX: Math.random() * w,
          baseY: Math.random() * h,
          r: layer.minR + Math.random() * (layer.maxR - layer.minR),
          twinkle: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.01 + Math.random() * 0.04,
          hue: 220 + Math.random() * 40, // 蓝-紫色系
        });
      }
    });

    // === 星云 ===
    const nebulae = [
      { x: w * 0.25, y: h * 0.35, rx: w * 0.28, ry: h * 0.2, color: "124,124,255" },
      { x: w * 0.7, y: h * 0.55, rx: w * 0.22, ry: h * 0.18, color: "192,132,252" },
      { x: w * 0.5, y: h * 0.75, rx: w * 0.3, ry: h * 0.15, color: "56,189,248" },
    ];

    // === 流星 ===
    const meteors = Array.from({ length: 3 }, () => resetMeteor());

    function resetMeteor() {
      return {
        x: Math.random() * w * 0.8,
        y: Math.random() * h * 0.3,
        len: 40 + Math.random() * 100,
        speed: 1.5 + Math.random() * 3.5,
        opacity: 0,
        delay: 2000 + Math.random() * 8000,
        startTime: performance.now(),
        active: false,
      };
    }

    // === 回声脉冲波纹 ===
    let pulseRings = [];

    function spawnPulse(x, y) {
      pulseRings.push({ x, y, radius: 0, opacity: 0.25, maxRadius: 60 + Math.random() * 80 });
    }

    // 定期自动脉冲
    let lastAutoPulse = performance.now();
    const autoPulseInterval = 8000 + Math.random() * 7000;

    function draw(timestamp) {
      ctx.clearRect(0, 0, w, h);

      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      // === 背景基底 ===
      const bg = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.7);
      bg.addColorStop(0, "rgba(12,12,35,1)");
      bg.addColorStop(0.5, "rgba(8,8,22,1)");
      bg.addColorStop(1, "rgba(3,3,12,1)");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // === 星云 ===
      for (const neb of nebulae) {
        const nx = neb.x + (mx - 0.5) * 20;
        const ny = neb.y + (my - 0.5) * 20;
        const grad = ctx.createRadialGradient(nx, ny, 0, nx, ny, neb.rx);
        grad.addColorStop(0, `rgba(${neb.color},0.025)`);
        grad.addColorStop(0.5, `rgba(${neb.color},0.008)`);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      // === 星星（逐层绘制 + 视差偏移） ===
      for (const layer of layers) {
        const offsetX = (mx - 0.5) * layer.parallax;
        const offsetY = (my - 0.5) * layer.parallax;

        for (const s of layer.stars) {
          s.twinkle += s.twinkleSpeed;
          const alpha = layer.opacity * (0.55 + 0.45 * Math.sin(s.twinkle));
          const sx = s.baseX + offsetX;
          const sy = s.baseY + offsetY;

          // 光晕
          if (s.r > 1.2) {
            const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, s.r * 3.5);
            glow.addColorStop(0, `rgba(${s.hue},${s.hue + 20},255,${alpha})`);
            glow.addColorStop(0.4, `rgba(${s.hue},${s.hue + 20},255,${alpha * 0.3})`);
            glow.addColorStop(1, "rgba(0,0,0,0)");
            ctx.beginPath();
            ctx.arc(sx, sy, s.r * 3.5, 0, Math.PI * 2);
            ctx.fillStyle = glow;
            ctx.fill();
          }

          // 核心
          ctx.beginPath();
          ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(220,225,255,${alpha})`;
          ctx.fill();
        }
      }

      // === 脉冲波纹 ===
      pulseRings = pulseRings.filter((ring) => {
        ring.radius += 0.8;
        ring.opacity -= 0.003;
        if (ring.opacity <= 0) return false;

        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(124,124,255,${ring.opacity})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        return true;
      });

      // 自动脉冲
      if (timestamp - lastAutoPulse > autoPulseInterval) {
        lastAutoPulse = timestamp;
        spawnPulse(w * 0.3 + Math.random() * w * 0.4, h * 0.3 + Math.random() * h * 0.4);
      }

      // === 流星 ===
      for (const m of meteors) {
        if (!m.active) {
          if (timestamp >= m.startTime) { m.active = true; m.opacity = 0.7; }
          continue;
        }
        if (m.opacity <= 0) {
          Object.assign(m, resetMeteor());
          m.startTime = timestamp + (2000 + Math.random() * 8000);
          continue;
        }

        m.x += m.speed;
        m.y += m.speed * 0.45;
        m.opacity -= 0.005;

        const gradient = ctx.createLinearGradient(
          m.x, m.y,
          m.x - m.len * 0.6, m.y - m.len * 0.25
        );
        gradient.addColorStop(0, `rgba(255,255,255,${m.opacity})`);
        gradient.addColorStop(1, "rgba(255,255,255,0)");

        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.len * 0.6, m.y - m.len * 0.25);
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      animationId = requestAnimationFrame(draw);
    }

    animationId = requestAnimationFrame(draw);

    // === 鼠标跟踪 ===
    const handleMouse = (e) => {
      mouseRef.current = {
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      };
    };
    window.addEventListener("mousemove", handleMouse, { passive: true });

    // === 窗口大小 ===
    const handleResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      // 重置星云位置
      nebulae[0].x = w * 0.25; nebulae[0].y = h * 0.35;
      nebulae[1].x = w * 0.7; nebulae[1].y = h * 0.55;
      nebulae[2].x = w * 0.5; nebulae[2].y = h * 0.75;
      // 星星需要重置 baseX/baseY，简化起见跳过
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("mousemove", handleMouse);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-0 pointer-events-none"
        style={{ width: "100vw", height: "100vh" }}
      />
      {/* 扫描线叠加 */}
      <div className="scanlines-overlay" />
      {/* 暗角 */}
      <div className="vignette" />
    </>
  );
}
