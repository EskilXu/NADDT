import type { Course, StudioInput } from "../types"

// Hand-written sample so the page works without an API key.
// 默认领域是医疗诊断，对应 FLCA Hedging Stack 的 H4 等级，
// 这样样例就能演示 D4（HITL）和 D1+D3 的强强联合。
export function demoCourse(input: StudioInput): Course {
  const domain = input.domain || "医疗诊断"
  const trackDuration =
    input.track === "fast"
      ? "2 周 / ~40h"
      : input.track === "deep"
        ? "8 周 / ~160h"
        : "4 周 / ~80h"

  return {
    meta: {
      title: `AI Practitioner Studio · ${domain} / ${input.years || 8}年 / ${trackLabel(input.track)}档`,
      track: input.track,
      duration: trackDuration,
      targetAudience: `在 ${domain} 领域有 ${input.years || 8} 年实战经验、希望用 AI 重塑自己工作方式而非被替代的从业者。`,
    },
    positioning: `你在 ${domain} 里积累的判断力——什么情境下哪个选项是对的、哪些异常值得追、哪些噪音可以丢——是 AI 学不会的。我们的工作是把这些判断力显式化、可注入到 AI 系统里，让你成为这个领域的 human-in-the-loop 设计师，而不是被 AI 替换的执行者。`,
    flcaTarget: {
      hedgingLevel: "H4",
      rationale: `${domain} 是高错误成本领域，单次幻觉可能造成不可逆后果，因此目标部署等级是 H4——D4（human-in-the-loop）数学上不可省，D1+D3 是地基。`,
      priorityDimensions: ["D1", "D3", "D4"],
    },
    layers: [
      {
        layer: 0,
        title: "定向 · 第一天解决一个真实问题",
        duration: "1 天",
        modules: [
          {
            title: `用 Claude Code 跑通你${domain}里的一个日常工作流`,
            description: `不讲理论。带一个你本周正在处理的真实任务进来，当天用 Claude Code 跑完一遍。重点是体感：哪里 AI 做得比你快、哪里它的输出你必须否决。`,
            tools: ["Claude Code"],
            humanCheckpoint: `判断哪一步的输出可以原样用、哪一步必须你来改`,
            deliverable: "一个跑通的工作流 + 一份「AI 失败模式清单」",
            dimensions: ["D4"],
          },
        ],
      },
      {
        layer: 1,
        title: "流动能力 · 让 AI 真的听懂你的领域",
        duration: input.track === "fast" ? "3 天" : "2 周",
        modules: [
          {
            title: `${domain}领域词表与判断标准的显式化`,
            description: `把你脑子里默认的术语、阈值、判断标准写出来，做成 AI 可读的上下文文件。这一步是后面所有 Agent 设计的基础。`,
            tools: ["Claude Code", "Markdown", "CLAUDE.md"],
            humanCheckpoint: `选择哪些隐性知识值得显式化、哪些保留在你脑子里`,
            deliverable: `一份 ${domain} 的 domain context pack`,
            dimensions: ["D2"],
          },
          {
            title: "上下文工程与外部知识检索：少而精的注入策略",
            description: `不是塞越多越好。学会哪些信息应该进 system prompt、哪些进单次任务、哪些走 RAG 接外部权威源。`,
            tools: ["Claude Code", "Prompt caching", "RAG"],
            humanCheckpoint: "判断模型在哪个层级会 over-fit 你给的例子、哪些事实必须走外部检索",
            dimensions: ["D1", "D2"],
          },
        ],
      },
      {
        layer: 2,
        title: "Agent 判断力 · 设计能自己跑、但你能否决的系统",
        duration: input.track === "fast" ? "1 周" : "4 周",
        modules: [
          {
            title: `直接处理：${input.problem || `${domain}里那个最耗你时间的判断题`}`,
            description: `把你输入的这个问题拆成 Agent 工作流，明确每一步的 human checkpoint，跑通一个 end-to-end 的小系统。`,
            tools: ["LangGraph", "MCP", "Claude Code"],
            humanCheckpoint: "决定哪些步骤是 AI 自动执行、哪些必须由你 review 后才能继续",
            deliverable: "一个能解决你输入问题的 Agent + 一份 checkpoint 设计文档",
            dimensions: ["D3", "D4"],
          },
          {
            title: "幻觉分诊：让模型自己标不确定性",
            description: `教 Agent 区分「我知道」「我猜的」「我需要问人」。这是把 AI 从演示品变成可用系统的关键一步——元认知覆盖。`,
            tools: ["MCP", "Structured output", "Guardrails"],
            humanCheckpoint: `判断模型自报的「不确定」是否真的对应你领域里需要复核的情境`,
            dimensions: ["D3"],
          },
        ],
      },
      {
        layer: 3,
        title: "位置确认 · 你在 human-AI loop 里到底站哪",
        duration: "贯穿全程",
        modules: [
          {
            title: "结营：位置陈述 + 系统演示",
            description: `不做 Demo Day。每个人讲清楚自己在 ${domain} 里 AI 能做什么、必须由你来做什么、为什么。指出自己守住的是 FLCA 的哪个维度——通常是 D4。`,
            tools: ["你自己的判断力"],
            humanCheckpoint: "决定哪些工作你要交给 AI、哪些你要守住",
            deliverable: "位置陈述 + 一个在运行的系统",
            dimensions: ["D4"],
          },
        ],
      },
    ],
    finalPositionStatement: {
      template: `在 [${domain}] 里，AI 能做到 X，但 Y 这个判断必须由我来做，因为 [理由]。我现在用的系统是这样运转的。`,
      example: `在 ${domain} 里，AI 能把初筛和结构化整理跑到 80% 准确率（D1+D3 已覆盖），但「这个边缘案例值不值得继续追下去」这个判断必须由我来做（D4），因为它依赖我 ${input.years || 8} 年在这个领域里积累的失败案例直觉——这种判断没有写在任何文献里。我现在的系统是：AI 跑初筛，把候选项按我的标准排序，每天 30 分钟我做最终决策，AI 把我的决策反哺到下一轮的 ranking 里。`,
    },
    riskWarnings: [
      "如果你的目标是「转码就业」或「拿 AI 工程师 offer」，本课程不适合——我们不教面试题，不做就业承诺。",
      "如果你期待被动接受 SOP、看视频写作业，本课程不适合——这里所有产出都基于你自己的领域判断，没有标准答案。",
      `如果你没有 ${input.years || 5} 年以上的 ${domain} 实战经验，部分模块会让你感到无从下手——建议从快轨开始，或先积累领域经验再回来。`,
    ],
  }
}

function trackLabel(track: StudioInput["track"]): string {
  switch (track) {
    case "fast":
      return "快轨"
    case "standard":
      return "标准"
    case "deep":
      return "深轨"
  }
}
