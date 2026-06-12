import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
} from "recharts";
import { TRAITS, TRAIT_KEYS } from "../data/constants.js";
import { getTopTraits } from "../utils/algorithm.js";
import useSound from "../hooks/useSound.js";

/**
 * 粒子特效组件 - 用于结局页的庆祝粒子
 */
function ParticleBurst() {
  const particles = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    angle: (i / 40) * 360,
    distance: 150 + Math.random() * 250,
    size: Math.random() * 3 + 1,
    delay: Math.random() * 0.8,
    color: ["#7c7cff", "#c084fc", "#38bdf8", "#fb923c"][Math.floor(Math.random() * 4)],
  }));

  return (
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
          }}
          initial={{ x: 0, y: 0, opacity: 0 }}
          animate={{
            x: Math.cos((p.angle * Math.PI) / 180) * p.distance,
            y: Math.sin((p.angle * Math.PI) / 180) * p.distance,
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: 2.5,
            delay: p.delay,
            ease: "easeOut",
            repeat: Infinity,
            repeatDelay: 3,
          }}
        />
      ))}
    </div>
  );
}

/**
 * 职业原型分析词生成
 */
const ARCHETYPES = {
  zhu_xing: {
    label: "创世建筑师",
    essence: "渴望从零构建，将混沌塑造成秩序井然的系统。",
    careers: ["系统架构师", "产品创始人", "工程总监", "城市规划师"],
  },
  tan_wei: {
    label: "深渊勘探者",
    essence: "用显微镜看世界，每一个细节都值得被解剖和理解。",
    careers: ["数据分析师", "科研人员", "精密工程师", "法医鉴定师"],
  },
  zhi_meng: {
    label: "星图编织者",
    essence: "在虚无中看见蓝图，用想象力牵引现实的边界。",
    careers: ["概念设计师", "作家/编剧", "战略规划师", "未来学家"],
  },
  qiao_jie: {
    label: "星桥搭建者",
    essence: "跨越个体之间的真空，连接孤岛成为星座。",
    careers: ["外交/谈判专家", "项目经理", "社区运营", "跨文化顾问"],
  },
  qi_ming: {
    label: "暗夜掌灯人",
    essence: "以知识和智慧为灯，照亮他人前行的道路。",
    careers: ["教育者", "导师/教练", "知识传播者", "公益倡导者"],
  },
  ding_xu: {
    label: "秩序编织者",
    essence: "在混乱中建立规则，让一切按最优路径运转。",
    careers: ["流程优化师", "项目经理", "审计/合规", "供应链总监"],
  },
  po_zhang: {
    label: "极限突破者",
    essence: "视线从不停留在障碍上，只聚焦于穿透它的瞬间。",
    careers: ["创业者", "极限运动员", "危机处理专家", "急诊医师"],
  },
  nei_guan: {
    label: "灵魂观测者",
    essence: "向内探索的深度决定了向外行走的广度。",
    careers: ["心理咨询师", "哲学研究者", "艺术家", "冥想导师"],
  },
  zhui_guang: {
    label: "真理追逐者",
    essence: "像飞蛾扑火，但扑的是真理与理想之光。",
    careers: ["科学家", "社会活动家", "调查记者", "人权律师"],
  },
  mao_wen: {
    label: "时空定锚者",
    essence: "无论外面风浪多大，你就是团队的压舱石。",
    careers: ["运营总监", "临床医师", "基础设施工程师", "资深船长"],
  },
};

function generateAnalysis(topTwo) {
  const [first, second] = topTwo;
  const primary = ARCHETYPES[first.key] ?? {
    label: first.name,
    essence: "拥有独一无二的特质组合。",
    careers: [],
  };
  const secondary = ARCHETYPES[second.key] ?? {
    label: second.name,
    essence: "",
    careers: [],
  };

  return {
    title: `${primary.label} × ${secondary.label}`,
    description: `你的核心驱动力来源于「${first.name}」——${primary.essence}\n\n而「${second.name}」作为你的第二驱动力，与之交织，形成了你独一无二的职业倾向：在浩瀚的银河职业版图中，你最适合站在两股力量的交汇点上——既有${first.name}者的炽热，又带着${second.name}者的沉静。`,
    careers: [...new Set([...primary.careers.slice(0, 3), ...secondary.careers.slice(0, 2)])],
    primary,
    secondary,
  };
}

export default function ResultView({ scores, endingNode, onRestart }) {
  const [chartReady, setChartReady] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const sound = useSound();
  const { stopHeartbeat, playDiscovery, playChoiceHover, playChoiceSelect } = sound;

  const topTwo = getTopTraits(scores, 2);
  const analysis = generateAnalysis(topTwo);

  // 雷达图数据（修复：之前缺失此变量导致页面崩溃）
  const chartData = TRAIT_KEYS.map((key) => ({
    trait: TRAITS[key]?.name ?? key,
    score: Math.round(scores[key] ?? 50),
    fullMark: 100,
  }));

  // 入场时序 + 音效（try-catch 防止 AudioContext 异常导致页面崩溃）
  useEffect(() => {
    try { stopHeartbeat(); } catch (_) {}
    const t1 = setTimeout(() => {
      setChartReady(true);
      try { playDiscovery(); } catch (_) {}
    }, 400);
    const t2 = setTimeout(() => setShowAnalysis(true), 2000);
    const t3 = setTimeout(() => setShowDetails(true), 3000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  return (
    <div className="relative z-10 flex flex-col items-center min-h-screen px-4 py-10 overflow-hidden">
      <ParticleBurst />

      {/* 结局标题 */}
      {endingNode && (
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="text-center mb-6"
        >
          <p className="text-xs tracking-[0.3em] text-stardust/25 mb-3">
            你的故事已写入回廊 · 结局
          </p>
          <h2 className="text-3xl md:text-4xl font-light tracking-[0.2em] text-stardust/90 mb-3">
            {endingNode.endingTitle}
          </h2>
          <p className="text-sm text-stardust/45 italic max-w-md leading-relaxed">
            "{endingNode.endingQuote}"
          </p>
        </motion.div>
      )}

      {/* 结局叙事 */}
      {endingNode && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 1 }}
          className="w-full max-w-2xl mb-10"
        >
          <div className="bg-space-800/40 backdrop-blur-sm border border-stardust/10 rounded-sm p-6 md:p-8">
            <p className="text-sm md:text-base leading-[1.9] text-stardust/80 whitespace-pre-line">
              {endingNode.story.join("\n\n")}
            </p>
          </div>
        </motion.div>
      )}

      {/* 雷达图 */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={chartReady ? { opacity: 1, scale: 1 } : {}}
        transition={{ duration: 1, ease: "easeOut" }}
        className="w-full max-w-lg bg-space-800/30 backdrop-blur-sm border border-stardust/8 rounded-sm p-4 mb-10"
      >
        <p className="text-xs text-stardust/25 tracking-[0.2em] text-center mb-3">
          星图 · 十维特质辐射
        </p>
        <ResponsiveContainer width="100%" height={420}>
          <RadarChart
            data={chartData}
            cx="50%"
            cy="48%"
            outerRadius="72%"
            margin={{ top: 10, right: 20, bottom: 10, left: 20 }}
          >
            <PolarGrid
              stroke="rgba(124,124,255,0.12)"
              strokeDasharray="3 3"
            />
            <PolarAngleAxis
              dataKey="trait"
              tick={{
                fill: "rgba(180,180,220,0.55)",
                fontSize: 12,
                fontWeight: 300,
              }}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 100]}
              tick={{ fill: "rgba(180,180,220,0.2)", fontSize: 9 }}
              axisLine={{ stroke: "rgba(124,124,255,0.08)" }}
              tickCount={5}
            />
            <Radar
              name="特质分数"
              dataKey="score"
              stroke="rgba(192,132,252,0.55)"
              fill="rgba(124,124,255,0.2)"
              fillOpacity={0.5}
              strokeWidth={1.5}
              dot={{ fill: "rgba(192,132,252,0.7)", r: 2.5 }}
              activeDot={{
                fill: "rgba(192,132,252,1)",
                r: 5,
                stroke: "rgba(255,255,255,0.3)",
                strokeWidth: 1,
              }}
              animationBegin={400}
              animationDuration={1500}
              animationEasing="easeOut"
            />
          </RadarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* 职业倾向分析 */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={showAnalysis ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-lg bg-space-800/35 backdrop-blur-sm border border-stardust/8 rounded-sm p-6 mb-6"
      >
        <h3 className="text-lg tracking-[0.2em] text-nebula/75 mb-3">
          {analysis.title}
        </h3>
        <p className="text-sm text-stardust/60 leading-relaxed whitespace-pre-line mb-4">
          {analysis.description}
        </p>
        {analysis.careers.length > 0 && (
          <div>
            <p className="text-[10px] text-stardust/25 mb-2 tracking-[0.2em]">
              适配职业方向
            </p>
            <div className="flex flex-wrap gap-2">
              {analysis.careers.map((career, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 2.8 + i * 0.1 }}
                  className="px-3 py-1.5 text-xs rounded-sm border border-stardust/15 bg-stardust/5 text-stardust/60 hover:border-stardust/30 hover:text-stardust/80 transition-colors"
                >
                  {career}
                </motion.span>
              ))}
            </div>
          </div>
        )}
      </motion.div>

      {/* 全维度分数 */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={showDetails ? { opacity: 1 } : {}}
        transition={{ duration: 0.8 }}
        className="w-full max-w-lg mb-10"
      >
        <p className="text-[10px] text-stardust/20 mb-3 tracking-[0.2em] text-center">
          全维度数值
        </p>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-1.5">
          {TRAIT_KEYS.map((key, i) => {
            const score = Math.round(scores[key] ?? 50);
            const isTop = topTwo.some((t) => t.key === key);
            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 3.2 + i * 0.05 }}
                className={`
                  flex flex-col items-center p-2.5 rounded-sm border text-xs
                  ${isTop ? "border-stardust/30 bg-stardust/8" : "border-stardust/5 bg-space-800/15"}
                `}
              >
                <span className={isTop ? "text-stardust/80" : "text-stardust/35"}>
                  {TRAITS[key]?.name ?? key}
                </span>
                <span
                  className={`font-mono text-sm mt-0.5 ${
                    isTop ? "text-nebula/80" : "text-stardust/25"
                  }`}
                >
                  {score}
                </span>
                {/* 小进度条 */}
                <div className="w-full h-[2px] bg-stardust/5 mt-1 rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${isTop ? "bg-gradient-to-r from-stardust/60 to-nebula/60" : "bg-stardust/15"}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${score}%` }}
                    transition={{ delay: 3.5 + i * 0.05, duration: 0.6, ease: "easeOut" }}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* 重新开始按钮 */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 4, duration: 1 }}
        className="mb-16"
      >
        <button
          onClick={() => { try { playChoiceSelect(); } catch (_) {} onRestart(); }}
          onMouseEnter={() => { try { playChoiceHover(); } catch (_) {} }}
          className="
            group px-10 py-3.5 text-sm tracking-[0.25em]
            border border-stardust/15
            bg-transparent
            text-stardust/50 rounded-sm
            hover:border-stardust/35 hover:text-stardust/80
            hover:bg-stardust/5
            hover:shadow-[0_0_25px_rgba(124,124,255,0.15)]
            transition-all duration-500 cursor-pointer
            active:scale-95
          "
        >
          <span className="mr-2 group-hover:animate-pulse">◈</span>
          重新踏入回廊
          <span className="ml-2 group-hover:animate-pulse">◈</span>
        </button>
      </motion.div>
    </div>
  );
}
