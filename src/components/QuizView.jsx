import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TRAITS } from "../data/constants.js";
import useSound from "../hooks/useSound.js";

/* ===================================================================
 * 连续打字机 Hook
 * =================================================================== */
function useContinuousTypewriter(paragraphs, enabled = true, charsPerTick = 1, msPerTick = 28) {
  const [displayed, setDisplayed] = useState("");
  const idxRef = useRef(0);
  const onCharRef = useRef(null); // 每打一个字触发的回调
  const fullText = useMemo(() => paragraphs.join("\n\n"), [paragraphs]);

  useEffect(() => {
    if (!enabled) { setDisplayed(fullText); return; }
    setDisplayed("");
    idxRef.current = 0;

    const pausePositions = new Set();
    let scanIdx = 0;
    for (let p = 0; p < paragraphs.length - 1; p++) {
      scanIdx += paragraphs[p].length + 2;
      pausePositions.add(scanIdx);
    }

    const timer = setInterval(() => {
      if (idxRef.current >= fullText.length) { clearInterval(timer); return; }
      const extraPause = pausePositions.has(idxRef.current) ? 4 : 1;
      for (let tick = 0; tick < charsPerTick * extraPause; tick++) {
        if (idxRef.current >= fullText.length) break;
        idxRef.current++;
      }
      setDisplayed(fullText.slice(0, idxRef.current));
      onCharRef.current?.();
    }, msPerTick);

    return () => clearInterval(timer);
  }, [fullText, enabled, charsPerTick, msPerTick]);

  const isComplete = displayed.length >= fullText.length;
  return { displayed, isComplete, onCharRef };
}

/* ===================================================================
 * 飞船 AI 评论
 * =================================================================== */
const AI_COMMENTS = {
  default: [
    "NAVI-7 ▶ 心率波动分析：你的前额叶皮层活跃度升高——正在做价值判断。",
    "NAVI-7 ▶ 硅基藤蔓的发光频率提升了 2.3%。根据之前的行为模式，它们可能在回应你的存在。",
    "NAVI-7 ▶ 这颗星球的电磁场以 0.4Hz 脉动，与人类 α 脑波高度重合。也许不是巧合。",
    "NAVI-7 ▶ 残存数据库匹配：建筑入口排列方式与第六纪元「沉思之门」传统一致。他们欢迎访客。",
  ],
  after_choice: [
    "NAVI-7 ▶ 选择已记录。这条路径将不可逆转地改变后续事件的可能性分布。",
    "NAVI-7 ▶ 你的决策逻辑与之前的勘探员行为模型产生了 12% 的偏差——我将其记录为「有趣」。",
    "NAVI-7 ▶ 我的预测模块无法确定这一分支的终局。根据历史数据——不确定性通常是好兆头。",
  ],
  near_end: [
    "NAVI-7 ▶ 前方信息场密度急剧升高。我的传感器感受到的……如果我能用一个人类词汇描述——应该是「期待」。",
    "NAVI-7 ▶ 回廊号信号正在衰减。但心跳信号越来越清晰。我们正在接近某个阈值。",
  ],
};

function pickAIComment(pool) {
  const arr = AI_COMMENTS[pool] || AI_COMMENTS.default;
  return arr[Math.floor(Math.random() * arr.length)];
}

/* ===================================================================
 * QuizView — 带音效 + CRT 特效
 * =================================================================== */
export default function QuizView({ node, onAnswer, currentNodeIndex, rippleLog }) {
  const sound = useSound();
  const { displayed, isComplete, onCharRef } = useContinuousTypewriter(node.story, true, 1, 26);

  const [phase, setPhase] = useState("typing");
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [aiComment, setAiComment] = useState(null);
  const [showAI, setShowAI] = useState(false);
  const [echoResonance, setEchoResonance] = useState(0);
  const [discoveryCards, setDiscoveryCards] = useState([]);

  // 打字机音效：每 4 个字符触发一次咔嗒声
  const charCountRef = useRef(0);
  onCharRef.current = () => {
    charCountRef.current++;
    if (charCountRef.current % 4 === 0) { try { sound.playTypewriter(); } catch (_) {} }
  };

  // 打字完成 → 显示 AI 面板 + 选项
  useEffect(() => {
    if (isComplete && phase === "typing") {
      const t1 = setTimeout(() => {
        setShowAI(true);
        setAiComment(pickAIComment(currentNodeIndex >= 3 ? "near_end" : "default"));
      }, 500);
      const t2 = setTimeout(() => setPhase("choices"), 1000);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    }
  }, [isComplete, phase, currentNodeIndex]);

  // 回声共振增长 + 中后期启动心跳
  useEffect(() => {
    const target = Math.min(85, (currentNodeIndex + 1) * 15 + Math.random() * 10);
    const timer = setTimeout(() => setEchoResonance(target), 800);
    // 第 2 个节点后开启心跳音效
    if (currentNodeIndex >= 2) { try { sound.startHeartbeat(); } catch (_) {} }
    return () => clearTimeout(timer);
  }, [currentNodeIndex]);

  // 选择
  const handleSelect = (index) => {
    if (phase !== "choices") return;
    try { sound.playChoiceSelect(); } catch (_) {}
    setSelectedIndex(index);
    setPhase("feedback");
    setAiComment(pickAIComment("after_choice"));

    // 发现物概率触发
    if (Math.random() > 0.4) {
      const discoveries = [
        { icon: "◈", title: "记忆碎片", desc: "一块第六纪元的量子记忆晶体，内含一段完整但不完整的人生影像。触碰它会让你短暂地——成为另一个人。" },
        { icon: "⬡", title: "硅基共生体样本", desc: "一段发光的藤蔓主动脱落，安静地躺在你的样本管中。它的发光频率与你的心率完全同步。" },
        { icon: "◉", title: "回声印记", desc: "信息态生命体在你意识中留下了一道微弱的印记。以后每当你面临重大抉择，它会轻轻闪烁——不替你做决定，只是提醒你：有人在看。" },
        { icon: "∴", title: "星图残片", desc: "NAVI-7 从未知信号中解析出一组坐标——指向银河系旋臂外侧一个未被任何文明标注过的区域。也许这是第六纪元文明的……故乡？" },
        { icon: "◎", title: "研究员笔记残页", desc: "那份老年研究员的私人笔记。最后一句写着：'今天早上醒来，我还能清晰地分辨自己的念头。希望明天也能。'下面没有了。" },
      ];
      const d = discoveries[Math.floor(Math.random() * discoveries.length)];
      setDiscoveryCards((prev) => [...prev, { ...d, id: Date.now() }]);
      try { sound.playDiscovery(); } catch (_) {}
    }

    setEchoResonance((prev) => Math.min(100, Math.max(0, prev + (Math.random() - 0.5) * 15)));
  };

  const handleContinue = () => {
    if (selectedIndex === null) return;
    try { sound.playTransition(); } catch (_) {}
    onAnswer(selectedIndex, node.choices[selectedIndex]);
  };

  const choice = selectedIndex !== null ? node.choices[selectedIndex] : null;

  return (
    <div className="relative z-10 flex flex-col lg:flex-row items-start justify-center min-h-screen px-4 py-8 gap-6">
      {/* ═══ 左侧叙事区 ═══ */}
      <div className="flex-1 w-full max-w-2xl mx-auto lg:mx-0">
        {/* 章节卡片 */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-6"
        >
          <div className="relative border border-stardust/10 bg-space-800/40 backdrop-blur-md rounded-sm p-5 overflow-hidden hologram-panel">
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-stardust/25 to-transparent" />
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-lg md:text-xl tracking-[0.2em] text-stardust/85 mb-0.5">
                  {node.chapter}
                </h3>
                <p className="text-xs text-stardust/30 tracking-widest">{node.location}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-stardust/20 tracking-widest">
                  深度 {currentNodeIndex + 1}
                </span>
                <div className="w-20 h-[2px] bg-stardust/6 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-stardust/35 to-nebula/45"
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(((currentNodeIndex + 1) / 6) * 100, 100)}%` }}
                    transition={{ duration: 0.8 }}
                  />
                </div>
              </div>
            </div>
            <p className="text-xs text-stardust/18 tracking-wider italic mt-2">— {node.atmosphere}</p>
          </div>
        </motion.div>

        {/* 叙事文本 */}
        <motion.div key={node.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6">
          <div className="crt-glow bg-space-900/55 backdrop-blur-sm border border-stardust/5 rounded-sm p-6 md:p-8 min-h-[140px]">
            <p className="text-sm md:text-base leading-[2.0] text-stardust/82 whitespace-pre-line">
              {displayed}
              {!isComplete && (
                <motion.span
                  animate={{ opacity: [1, 0.15] }}
                  transition={{ duration: 0.55, repeat: Infinity }}
                  className="text-nebula/65 ml-0.5 align-bottom"
                >
                  ▌
                </motion.span>
              )}
            </p>
          </div>
        </motion.div>

        {/* 发现物卡片 */}
        <AnimatePresence>
          {discoveryCards.map((card) => (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, x: -40, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ type: "spring", stiffness: 180, damping: 16 }}
              className="mb-3 p-3 border border-ember/12 bg-ember/4 rounded-sm"
            >
              <div className="flex items-center gap-2">
                <motion.span
                  className="text-ember/55 text-sm"
                  animate={{ scale: [1, 1.2, 1], opacity: [0.6, 1, 0.6] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {card.icon}
                </motion.span>
                <span className="text-xs text-ember/65 tracking-wider font-medium">{card.title}</span>
                <span className="text-[10px] text-stardust/12 tracking-widest">新发现</span>
              </div>
              <p className="text-xs text-stardust/40 mt-1.5 leading-relaxed">{card.desc}</p>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* 选项 */}
        <AnimatePresence>
          {phase === "choices" && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="flex flex-col gap-3 mb-6"
            >
              {node.choices.map((c, index) => (
                <motion.button
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.12, duration: 0.35 }}
                  onClick={() => handleSelect(index)}
                  onMouseEnter={() => { try { sound.playChoiceHover(); } catch (_) {} }}
                  className="group text-left px-5 py-4 rounded-sm border transition-all duration-300 cursor-pointer
                    border-stardust/6 bg-space-800/15
                    hover:border-stardust/25 hover:bg-space-800/32
                    hover:shadow-[0_0_16px_rgba(124,124,255,0.12)] hover:-translate-y-0.5
                    active:scale-[0.98] glitch-hover"
                >
                  <div className="flex items-start gap-3">
                    <span className="shrink-0 mt-0.5 text-xs tracking-widest font-mono text-stardust/20 group-hover:text-stardust/50 transition-colors">
                      [{index === 0 ? "α" : index === 1 ? "β" : "γ"}]
                    </span>
                    <div className="flex-1 min-w-0">
                      <span className="text-sm md:text-base text-stardust/70 group-hover:text-stardust/90 leading-relaxed transition-colors">
                        {c.text}
                      </span>
                      {c.hint && (
                        <span className="block mt-1.5 text-[10px] text-stardust/15 tracking-widest italic group-hover:text-stardust/25 transition-colors">
                          {c.hint}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* 反馈 */}
        <AnimatePresence>
          {phase === "feedback" && choice && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="bg-space-700/35 border border-stardust/6 rounded-sm p-4 mb-4">
                <p className="text-[10px] text-stardust/20 mb-2.5 tracking-[0.2em]">
                  ◈ 星轨涟漪
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(choice.effects).map(([key, delta]) => (
                    <motion.span
                      key={key}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 350, damping: 14 }}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm text-xs font-mono
                        ${delta > 0 ? "bg-cosmic/6 text-cosmic border border-cosmic/12" : "bg-ember/6 text-ember border border-ember/12"}`}
                    >
                      <span className="font-normal">{TRAITS[key]?.name ?? key}</span>
                      <span>{delta > 0 ? `+${delta}` : delta}</span>
                    </motion.span>
                  ))}
                </div>
                {rippleLog && rippleLog.length > 0 && (
                  <details className="mt-3">
                    <summary className="text-[10px] text-stardust/15 cursor-pointer hover:text-stardust/35 transition-colors">
                      联动日志
                    </summary>
                    <div className="mt-2 space-y-1 max-h-24 overflow-y-auto">
                      {rippleLog.map((entry, i) => (
                        <p key={i} className="text-[10px] text-stardust/25">{entry.reason}</p>
                      ))}
                    </div>
                  </details>
                )}
              </div>
              <button
                onClick={handleContinue}
                className="w-full py-3.5 text-sm tracking-[0.25em] border border-stardust/15 bg-stardust/4
                  text-stardust/70 rounded-sm hover:bg-stardust/10 hover:border-stardust/30 hover:text-stardust
                  transition-all duration-300 cursor-pointer active:scale-[0.98]"
              >
                {node.isEnding ? "见证你的终章" : "继续前行"} →
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ═══ 右侧 AI 面板 ═══ */}
      <div className="w-full max-w-2xl lg:max-w-xs lg:sticky lg:top-8 mx-auto lg:mx-0">
        <AnimatePresence>
          {showAI && (
            <motion.div
              initial={{ opacity: 0, x: 25 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="border border-stardust/6 bg-space-800/20 backdrop-blur-sm rounded-sm p-4 hologram-panel"
            >
              {/* AI 头像 */}
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-stardust/4">
                <motion.div
                  className="w-9 h-9 rounded-full bg-gradient-to-br from-cosmic/25 to-nebula/25 border border-stardust/15 flex items-center justify-center"
                  animate={{ boxShadow: [
                    "0 0 6px rgba(56,189,248,0.15)",
                    "0 0 14px rgba(56,189,248,0.35)",
                    "0 0 6px rgba(56,189,248,0.15)"
                  ]}}
                  transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                >
                  <span className="text-cosmic/60 text-sm font-mono">◈</span>
                </motion.div>
                <div>
                  <p className="text-xs text-cosmic/50 tracking-widest font-medium">NAVI-7</p>
                  <p className="text-[10px] text-stardust/15">回廊号 · 舰载智能体</p>
                </div>
              </div>

              {/* AI 评论 */}
              <motion.p
                key={aiComment}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="text-xs text-stardust/50 leading-relaxed mb-4"
              >
                {aiComment}
              </motion.p>

              {/* 回声共振计 */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] text-stardust/15 tracking-widest">回声共振</span>
                  <motion.span
                    className="text-[10px] text-nebula/35 font-mono"
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.3, repeat: Infinity }}
                  >
                    {Math.round(echoResonance)}%
                  </motion.span>
                </div>
                <div className="h-1.5 bg-space-700/40 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-cosmic/40 via-nebula/50 to-stardust/40"
                    animate={{ width: `${echoResonance}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                </div>
                <p className="text-[9px] text-stardust/10 mt-1.5 leading-relaxed">
                  {echoResonance < 20 ? "微弱——信号在深海深处若隐若现。" :
                   echoResonance < 45 ? "波动——有什么东西正在苏醒。" :
                   echoResonance < 70 ? "清晰——它在倾听。每一个选择都在加深共振。" :
                   "强烈——你与回声之间的壁垒正在消融。"}
                </p>
              </div>

              {/* 藏品计数 */}
              {discoveryCards.length > 0 && (
                <div className="mt-4 pt-3 border-t border-stardust/4">
                  <p className="text-[10px] text-stardust/15 tracking-widest mb-2">
                    回廊藏品 · {discoveryCards.length} 件
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {discoveryCards.map((card) => (
                      <motion.span
                        key={card.id}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 300 }}
                        className="text-xs px-2 py-0.5 rounded-sm bg-ember/3 border border-ember/8 text-ember/35"
                      >
                        {card.icon} {card.title}
                      </motion.span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
