/**
 * 星轨涟漪算法 (Star Ripple Algorithm)
 *
 * 处理玩家选择后的分数更新：
 * 1. 阻尼增加：实际增加 = 理论增加 × (1 - 当前分数/100)
 * 2. 联动扣减：根据 LINKAGE_MAP 触发关联特质的分数变化
 * 3. 分数裁剪：确保所有分数在 [0, 100] 范围内
 */

import { TRAITS, LINKAGE_MAP, MIN_SCORE, MAX_SCORE } from "../data/constants.js";

/**
 * 根据选择的效果对象，更新所有特质分数
 *
 * @param {Object} currentScores - 当前各特质的分数 { traitKey: number }
 * @param {Object} effects - 本次选择的直接影响 { traitKey: deltaNumber }
 * @returns {Object} { newScores, rippleLog }
 *   newScores: 更新后的分数
 *   rippleLog: 涟漪变化日志 [{ trait, delta, reason }]
 */
export function applyStarRipple(currentScores, effects) {
  // 深拷贝当前分数
  const scores = { ...currentScores };
  const rippleLog = [];

  // --- 第一步：收集所有待处理的变动（先计算，后应用） ---
  // 结构：{ traitKey: accumulatedDelta }
  const pendingDeltas = {};

  // 处理每个直接影响
  for (const [traitKey, rawDelta] of Object.entries(effects)) {
    if (rawDelta <= 0) {
      // 扣减直接应用
      pendingDeltas[traitKey] = (pendingDeltas[traitKey] || 0) + rawDelta;
    } else {
      // 增加：应用阻尼公式
      const current = scores[traitKey] ?? 50;
      const damped = rawDelta * (1 - current / MAX_SCORE);
      const rounded = Math.round(damped * 100) / 100;
      pendingDeltas[traitKey] = (pendingDeltas[traitKey] || 0) + rounded;
      rippleLog.push({
        trait: traitKey,
        delta: rounded,
        reason: `直接增加 (理论 +${rawDelta}，阻尼后 +${rounded.toFixed(1)})`,
      });
    }
  }

  // 处理联动效应
  for (const [sourceTrait, rawDelta] of Object.entries(effects)) {
    if (rawDelta <= 0) continue; // 只有增加才触发联动

    const linkages = LINKAGE_MAP[sourceTrait] || {};
    for (const [targetTrait, coefficient] of Object.entries(linkages)) {
      const currentSrc = scores[sourceTrait] ?? 50;
      const dampedMain = rawDelta * (1 - currentSrc / MAX_SCORE);
      const rippleDelta = dampedMain * coefficient;
      const rounded = Math.round(rippleDelta * 100) / 100;

      pendingDeltas[targetTrait] = (pendingDeltas[targetTrait] || 0) + rounded;
      rippleLog.push({
        trait: targetTrait,
        delta: rounded,
        reason: `联动效应 (来自 ${TRAITS[sourceTrait]?.name ?? sourceTrait}，系数 ${coefficient})`,
      });
    }
  }

  // --- 第二步：应用所有待处理变动 ---
  for (const [traitKey, delta] of Object.entries(pendingDeltas)) {
    if (delta === 0) continue;
    scores[traitKey] = Math.round(
      Math.min(MAX_SCORE, Math.max(MIN_SCORE, (scores[traitKey] ?? 50) + delta))
    );
  }

  return { newScores: scores, rippleLog };
}

/**
 * 初始化所有特质的默认分数
 */
export function initScores() {
  const scores = {};
  for (const key of Object.keys(TRAITS)) {
    scores[key] = 50;
  }
  return scores;
}

/**
 * 获取最高的 N 个特质
 * @param {Object} scores
 * @param {number} n
 * @returns {Array<{ key: string, name: string, score: number }>}
 */
export function getTopTraits(scores, n = 2) {
  return Object.entries(scores)
    .map(([key, score]) => ({
      key,
      name: TRAITS[key]?.name ?? key,
      score,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n);
}
