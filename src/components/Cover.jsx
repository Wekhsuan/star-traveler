import { motion } from "framer-motion";
import useSound from "../hooks/useSound.js";

export default function Cover({ onStart }) {
  const { playStart, playChoiceHover } = useSound();

  const lineVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.35, duration: 0.9, ease: "easeOut" },
    }),
  };

  const handleStart = () => {
    try { playStart(); } catch (_) {}
    setTimeout(() => onStart(), 400);
  };

  return (
    <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 text-center overflow-hidden">
      {/* 浮动粒子 */}
      {Array.from({ length: 12 }).map((_, i) => (
        <div
          key={i}
          className="float-particle pointer-events-none"
          style={{
            left: `${10 + Math.random() * 80}%`,
            top: `${20 + Math.random() * 60}%`,
            animationDelay: `${Math.random() * 4}s`,
            animationDuration: `${3 + Math.random() * 5}s`,
          }}
        />
      ))}

      {/* 旋转星环 */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
        <motion.div
          className="w-[500px] h-[500px] rounded-full border border-stardust/10"
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] rounded-full border border-nebula/8"
          animate={{ rotate: -360 }}
          transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[260px] h-[260px] rounded-full border border-cosmic/6"
          animate={{ rotate: 360 }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        />
        {/* 脉冲环 */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px] rounded-full pulse-ring" />
      </div>

      {/* 标题 */}
      <motion.h1
        custom={0}
        variants={lineVariants}
        initial="hidden"
        animate="visible"
        className="relative text-5xl md:text-7xl font-bold tracking-[0.15em] text-transparent bg-clip-text bg-gradient-to-b from-stardust via-nebula to-cosmic glow-text mb-4 flicker-subtle"
      >
        星旅者
      </motion.h1>

      <motion.h2
        custom={1}
        variants={lineVariants}
        initial="hidden"
        animate="visible"
        className="relative text-2xl md:text-3xl font-light tracking-[0.4em] text-stardust/70 mb-16"
      >
        回廊原典
      </motion.h2>

      {/* 引言 */}
      <motion.p
        custom={2}
        variants={lineVariants}
        initial="hidden"
        animate="visible"
        className="relative max-w-md text-sm md:text-base text-stardust/40 leading-relaxed mb-10"
      >
        在无垠的星河回廊中，每一个选择都是一次引力涟漪。
        <br />
        推开这扇门，让光芒穿透深渊，映照你灵魂的星图。
      </motion.p>

      {/* 开始按钮 */}
      <motion.div
        custom={3}
        variants={lineVariants}
        initial="hidden"
        animate="visible"
      >
        <button
          onClick={handleStart}
          onMouseEnter={() => playChoiceHover()}
          className="
            group relative z-10
            px-12 py-5
            text-lg tracking-[0.3em]
            border border-stardust/30
            bg-stardust/5 backdrop-blur-sm
            text-stardust
            rounded-sm
            transition-all duration-500 ease-out cursor-pointer
            hover:bg-stardust/15
            hover:border-stardust/60
            hover:shadow-[0_0_40px_rgba(124,124,255,0.3)]
            active:scale-95
          "
        >
          <span className="absolute inset-0 rounded-sm bg-gradient-to-r from-transparent via-stardust/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <span className="relative flex items-center gap-4">
            <motion.span
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            >
              ◈
            </motion.span>
            推开回廊之门
            <motion.span
              animate={{ opacity: [1, 0.4, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            >
              ◈
            </motion.span>
          </span>
          {/* 按钮脉冲环 */}
          <span className="absolute inset-0 rounded-sm pulse-ring" style={{ animationDuration: "3s" }} />
        </button>
      </motion.div>

      {/* 底部版本号 */}
      <motion.p
        custom={4}
        variants={lineVariants}
        initial="hidden"
        animate="visible"
        className="absolute bottom-8 text-xs text-stardust/15 tracking-[0.3em]"
      >
        VER . 2 . 1 — CORRIDOR CANON — ABYSSAL EDITION
      </motion.p>
    </div>
  );
}
