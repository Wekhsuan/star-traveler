/**
 * 10大特质维度定义
 * 每个特质包含：key, name(中文名), description(简短描述)
 */
export const TRAITS = {
  zhu_xing: {
    key: "zhu_xing",
    name: "铸星",
    description: "创造与构建新事物的渴望",
  },
  tan_wei: {
    key: "tan_wei",
    name: "探微",
    description: "深入细节、精密分析的能力",
  },
  zhi_meng: {
    key: "zhi_meng",
    name: "织梦",
    description: "想象力与愿景的丰沛程度",
  },
  qiao_jie: {
    key: "qiao_jie",
    name: "桥接",
    description: "连接人与思想、促成协作",
  },
  qi_ming: {
    key: "qi_ming",
    name: "启明",
    description: "传授知识、引领他人的意愿",
  },
  ding_xu: {
    key: "ding_xu",
    name: "定序",
    description: "在混乱中建立秩序的能力",
  },
  po_zhang: {
    key: "po_zhang",
    name: "破障",
    description: "突破困境与极限的韧性",
  },
  nei_guan: {
    key: "nei_guan",
    name: "内观",
    description: "自我觉察与内省的深度",
  },
  zhui_guang: {
    key: "zhui_guang",
    name: "追光",
    description: "追逐理想与真理的执着",
  },
  mao_wen: {
    key: "mao_wen",
    name: "锚稳",
    description: "在动荡中保持沉稳与可靠",
  },
};

/** 所有特质 key 列表 */
export const TRAIT_KEYS = Object.keys(TRAITS);

/** 初始分数 */
export const INITIAL_SCORE = 50;

/** 分数范围 */
export const MIN_SCORE = 0;
export const MAX_SCORE = 100;

/**
 * 特质联动关系映射
 * 当某个特质增加时，会触及其他特质的扣减
 * 值为联动系数（负值表示扣减，正值表示增益）
 */
export const LINKAGE_MAP = {
  zhu_xing: { nei_guan: -0.2, zhui_guang: 0.05 },
  tan_wei: { zhi_meng: -0.15, ding_xu: 0.1 },
  zhi_meng: { tan_wei: -0.15, mao_wen: -0.1 },
  qiao_jie: { nei_guan: -0.1, po_zhang: 0.1 },
  qi_ming: { nei_guan: 0.1, zhui_guang: 0.05 },
  ding_xu: { zhi_meng: -0.1, po_zhang: 0.1 },
  po_zhang: { mao_wen: -0.15, nei_guan: -0.1 },
  nei_guan: { zhui_guang: -0.1, qiao_jie: -0.1 },
  zhui_guang: { mao_wen: -0.2, nei_guan: -0.1 },
  mao_wen: { zhui_guang: -0.15, zhi_meng: -0.1 },
};
