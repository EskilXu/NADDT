export type Track = "fast" | "standard" | "deep"

export type TechLevel = "beginner" | "intermediate" | "advanced"

// FLCA · Four-Layer Cognitive Architecture (https://github.com/EskilXu/FLCA)
// 幻觉结构性不可消除,四个非冗余维度按领域错误成本分配干预。
export type FlcaDimension = "D1" | "D2" | "D3" | "D4"

// Hedging Stack · 按容错阈值选择部署等级
export type HedgingLevel = "H0" | "H1" | "H2" | "H3" | "H4"

export interface StudioInput {
  domain: string
  years: number
  track: Track
  problem: string
  techLevel: TechLevel
}

export interface Module {
  title: string
  description: string
  tools: string[]
  humanCheckpoint: string
  deliverable?: string
  // 这个模块主要训练 FLCA 的哪些维度。至少 1 个,最多 3 个。
  dimensions: FlcaDimension[]
}

export interface Layer {
  layer: 0 | 1 | 2 | 3
  title: string
  duration: string
  modules: Module[]
}

export interface PositionStatement {
  template: string
  example: string
}

export interface FlcaTarget {
  hedgingLevel: HedgingLevel
  // 为什么这个领域 + 这个问题落在这一档。1-2 句。
  rationale: string
  // 这个 hedging level 下必须重点训练的维度。
  priorityDimensions: FlcaDimension[]
}

export interface Course {
  meta: {
    title: string
    track: Track
    duration: string
    targetAudience: string
  }
  positioning: string
  flcaTarget: FlcaTarget
  layers: Layer[]
  finalPositionStatement: PositionStatement
  riskWarnings: string[]
}
