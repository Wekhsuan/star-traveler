import { useCallback, useRef } from "react";

/**
 * 程序化音效系统 — Web Audio API 全合成，零外部音频文件
 *
 * 使用方式:
 *   const { playTypewriter, playChoice, playDiscovery, playTransition, playStart, playHeartbeat } = useSound();
 *   <button onClick={() => playChoice()}>...</button>
 */

let audioCtx = null;
function getCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  // 某些浏览器需要 resume
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

/** 工具: 创建基础正弦波 */
function sine(ctx, freq, duration, vol = 0.08, type = "sine") {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + duration);
  return { osc, gain };
}

/** 工具: 噪声发生器 */
function noise(ctx, duration, vol = 0.03) {
  const bufferSize = ctx.sampleRate * duration;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 3000;
  filter.Q.value = 0.8;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(ctx.currentTime);
  source.stop(ctx.currentTime + duration);
}

export default function useSound() {
  const heartbeatRef = useRef(null);
  const heartbeatActive = useRef(false);

  /** 打字机点击 — 极轻柔的咔嗒，几乎融入环境 */
  const playTypewriter = useCallback(() => {
    try {
      const ctx = getCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 800 + Math.random() * 300;
      gain.gain.setValueAtTime(0.006, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.02);
      // 加一个低通滤波器让声音更柔和
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 600;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.025);
    } catch (_) { /* 静默失败 */ }
  }, []);

  /** 选项悬停 — 微妙的上扬音 */
  const playChoiceHover = useCallback(() => {
    const ctx = getCtx();
    sine(ctx, 520, 0.12, 0.025);
  }, []);

  /** 选项选中 — 确定感的低频共鸣 */
  const playChoiceSelect = useCallback(() => {
    const ctx = getCtx();
    sine(ctx, 220, 0.25, 0.06);
    setTimeout(() => sine(ctx, 330, 0.2, 0.04), 80);
    setTimeout(() => sine(ctx, 440, 0.15, 0.03), 150);
  }, []);

  /** 发现物弹出 — 明亮的三音上行 */
  const playDiscovery = useCallback(() => {
    const ctx = getCtx();
    sine(ctx, 660, 0.15, 0.06);
    setTimeout(() => sine(ctx, 880, 0.15, 0.05), 100);
    setTimeout(() => sine(ctx, 1100, 0.25, 0.05), 200);
    // 加一点噪声模拟"闪烁"
    setTimeout(() => noise(ctx, 0.1, 0.015), 150);
  }, []);

  /** 场景过渡 — 柔和的低频风声（不是蜂鸣器！） */
  const playTransition = useCallback(() => {
    try {
      const ctx = getCtx();
      // 使用柔和的白噪声通过缓慢变化的带通滤波器，模拟"深海暗流"感
      const bufferSize = ctx.sampleRate * 0.7;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(150, ctx.currentTime);
      filter.frequency.linearRampToValueAtTime(600, ctx.currentTime + 0.35);
      filter.frequency.linearRampToValueAtTime(150, ctx.currentTime + 0.7);
      filter.Q.value = 1;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.025, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.7);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start(ctx.currentTime);
      source.stop(ctx.currentTime + 0.75);
    } catch (_) { /* 静默失败 */ }
  }, []);

  /** 开始按钮 — 深沉共鸣 */
  const playStart = useCallback(() => {
    const ctx = getCtx();
    sine(ctx, 55, 0.6, 0.1, "triangle");
    setTimeout(() => sine(ctx, 82.5, 0.5, 0.06, "triangle"), 150);
    setTimeout(() => sine(ctx, 110, 0.4, 0.04), 300);
    // 加一点低频噪声营造"门打开"的感觉
    setTimeout(() => {
      const n = ctx.createBufferSource();
      const buf = ctx.createBuffer(1, ctx.sampleRate * 0.4, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      n.buffer = buf;
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 150;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.04, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
      n.connect(f); f.connect(g); g.connect(ctx.destination);
      n.start(); n.stop(ctx.currentTime + 0.4);
    }, 350);
  }, []);

  /** 回声心跳 — 极其轻柔的 1.3 秒间隔低频，像远处的鼓 */
  const startHeartbeat = useCallback(() => {
    if (heartbeatActive.current) return;
    heartbeatActive.current = true;
    const tick = () => {
      if (!heartbeatActive.current) return;
      try {
        const ctx = getCtx();
        // 非常轻柔的低频——音量从 0.07 降到 0.025
        sine(ctx, 36, 0.35, 0.025, "sine");
        setTimeout(() => { try { sine(ctx, 54, 0.2, 0.012, "sine"); } catch (_) {} }, 120);
        heartbeatRef.current = setTimeout(tick, 1300);
      } catch (_) { heartbeatActive.current = false; }
    };
    tick();
  }, []);

  const stopHeartbeat = useCallback(() => {
    heartbeatActive.current = false;
    if (heartbeatRef.current) clearTimeout(heartbeatRef.current);
  }, []);

  return {
    playTypewriter,
    playChoiceHover,
    playChoiceSelect,
    playDiscovery,
    playTransition,
    playStart,
    startHeartbeat,
    stopHeartbeat,
  };
}
