export type Track = "fast" | "standard" | "deep"

export type TechLevel = "beginner" | "intermediate" | "advanced"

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

export interface Course {
  meta: {
    title: string
    track: Track
    duration: string
    targetAudience: string
  }
  positioning: string
  layers: Layer[]
  finalPositionStatement: PositionStatement
  riskWarnings: string[]
}
