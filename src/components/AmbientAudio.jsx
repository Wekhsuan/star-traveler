import { useEffect, useRef } from "react";

/**
 * 环境音生成器
 * 使用 Web Audio API 合成深空科幻氛围音
 *   - 低频持续 drone（2 个 detuned 正弦波）
 *   - 慢速滤波扫过模拟"深海/深空"感
 *   - 随机的水滴/气泡声
 */
export default function AmbientAudio({ active = false }) {
  const nodesRef = useRef([]);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!active) {
      // 清理所有音频节点
      nodesRef.current.forEach((n) => {
        try { n.stop?.(); } catch (_) { /* already stopped */ }
        try { n.disconnect?.(); } catch (_) {}
      });
      nodesRef.current = [];
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();

    // === 主 drone: 两个轻微 detuned 的正弦波，制造辽阔感 ===
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.035; // 非常低的音量，背景存在感
    masterGain.connect(ctx.destination);

    const osc1 = ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.value = 38; // 低沉的 D
    const osc2 = ctx.createOscillator();
    osc2.type = "sine";
    osc2.frequency.value = 38.6; // 微偏移，制造缓慢的拍频

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 200;
    filter.Q.value = 1.5;

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(masterGain);

    // 慢速 LFO 调制滤波频率，产生"呼吸感"
    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.08; // 非常慢，12.5 秒一个周期
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 60;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    osc1.start();
    osc2.start();
    lfo.start();
    nodesRef.current.push(osc1, osc2, lfo, filter, masterGain, lfoGain);

    // === 第二层: 高频 shimmer（模拟星光/冰晶） ===
    const shimmerGain = ctx.createGain();
    shimmerGain.gain.value = 0.008;
    shimmerGain.connect(ctx.destination);

    const shimmerOsc = ctx.createOscillator();
    shimmerOsc.type = "triangle";
    shimmerOsc.frequency.value = 1200;
    const shimmerFilter = ctx.createBiquadFilter();
    shimmerFilter.type = "bandpass";
    shimmerFilter.frequency.value = 1500;
    shimmerFilter.Q.value = 8;

    const shimmerLfo = ctx.createOscillator();
    shimmerLfo.type = "sine";
    shimmerLfo.frequency.value = 0.15;
    const shimmerLfoGain = ctx.createGain();
    shimmerLfoGain.gain.value = 400;
    shimmerLfo.connect(shimmerLfoGain);
    shimmerLfoGain.connect(shimmerFilter.frequency);

    shimmerOsc.connect(shimmerFilter);
    shimmerFilter.connect(shimmerGain);
    shimmerOsc.start();
    shimmerLfo.start();
    nodesRef.current.push(shimmerOsc, shimmerLfo, shimmerFilter, shimmerGain, shimmerLfoGain);

    // === 随机"水滴/气泡"声: 每隔 3~8 秒随机播放 ===
    const playDrip = () => {
      if (!active) return;
      const dripOsc = ctx.createOscillator();
      const dripGain = ctx.createGain();
      const dripFilter = ctx.createBiquadFilter();
      dripOsc.type = "sine";
      dripOsc.frequency.value = 600 + Math.random() * 800;
      dripFilter.type = "bandpass";
      dripFilter.frequency.value = 900 + Math.random() * 600;
      dripFilter.Q.value = 3 + Math.random() * 5;
      dripGain.gain.setValueAtTime(0.02, ctx.currentTime);
      dripGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
      dripOsc.connect(dripFilter);
      dripFilter.connect(dripGain);
      dripGain.connect(ctx.destination);
      dripOsc.start(ctx.currentTime);
      dripOsc.stop(ctx.currentTime + 0.7);
      dripOsc.onended = () => { dripOsc.disconnect(); dripGain.disconnect(); dripFilter.disconnect(); };
    };

    const scheduleDrip = () => {
      playDrip();
      timerRef.current = setTimeout(scheduleDrip, 3000 + Math.random() * 5000);
    };
    timerRef.current = setTimeout(scheduleDrip, 2000 + Math.random() * 3000);

    return () => {
      nodesRef.current.forEach((n) => {
        try { n.stop?.(); } catch (_) {}
        try { n.disconnect?.(); } catch (_) {}
      });
      nodesRef.current = [];
      if (timerRef.current) clearTimeout(timerRef.current);
      // 注意：不关闭 ctx，其他音效可能仍在用
    };
  }, [active]);

  return null; // 纯音频组件，无视觉输出
}
