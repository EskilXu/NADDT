import type { Course, FlcaDimension } from "../types"

export const ALL_DIMENSIONS: FlcaDimension[] = ["D1", "D2", "D3", "D4"]

export const DIMENSION_META: Record<
  FlcaDimension,
  { name: string; tagline: string; color: string }
> = {
  D1: {
    name: "Physical Grounding",
    tagline: "世界状态锚定 · RAG / 外部知识",
    color: "#0e7490",
  },
  D2: {
    name: "Schema Generalisation",
    tagline: "结构性迁移 · 微调 / 领域 schema",
    color: "#7c3aed",
  },
  D3: {
    name: "Metacognitive Coverage",
    tagline: "元认知 · 置信度 / guardrails",
    color: "#c2410c",
  },
  D4: {
    name: "Motivational Alignment",
    tagline: "动机对齐 · HITL / 责任归属",
    color: "#15803d",
  },
}

export interface CoverageReport {
  counts: Record<FlcaDimension, number>
  missing: FlcaDimension[]
  isComplete: boolean
}

export function computeCoverage(course: Course): CoverageReport {
  const counts: Record<FlcaDimension, number> = {
    D1: 0,
    D2: 0,
    D3: 0,
    D4: 0,
  }

  for (const layer of course.layers) {
    for (const module of layer.modules) {
      for (const dim of module.dimensions || []) {
        counts[dim] = (counts[dim] || 0) + 1
      }
    }
  }

  const missing = ALL_DIMENSIONS.filter((d) => counts[d] === 0)
  return { counts, missing, isComplete: missing.length === 0 }
}
