import { useEffect, useState } from "react"
import type { Course, StudioInput, Track, TechLevel, FlcaDimension } from "./types"
import { generateCourse } from "./lib/anthropic"
import { demoCourse } from "./lib/demo"
import { ALL_DIMENSIONS, DIMENSION_META, computeCoverage } from "./lib/flca"
import "./App.css"

const API_KEY_STORAGE = "studio.anthropic_key"

const DEFAULTS: StudioInput = {
  domain: "",
  years: 8,
  track: "standard",
  problem: "",
  techLevel: "intermediate",
}

function App() {
  const [input, setInput] = useState<StudioInput>(DEFAULTS)
  const [apiKey, setApiKey] = useState("")
  const [course, setCourse] = useState<Course | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const saved = localStorage.getItem(API_KEY_STORAGE)
    if (saved) setApiKey(saved)
  }, [])

  function saveKey(key: string) {
    setApiKey(key)
    if (key) localStorage.setItem(API_KEY_STORAGE, key)
    else localStorage.removeItem(API_KEY_STORAGE)
  }

  async function onGenerate(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      if (!apiKey) {
        setCourse(demoCourse(input))
      } else {
        const result = await generateCourse(input, apiKey)
        setCourse(result)
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  function onDemo() {
    setError(null)
    setCourse(demoCourse(input))
  }

  return (
    <div className="app">
      <header className="hero">
        <p className="kicker">AI Practitioner Studio</p>
        <h1>不教就业。教你在 human-AI loop 里站住位置。</h1>
        <p className="subhead">
          输入你的领域和当前在解决的问题，我们按「三层螺旋（教学）×
          FLCA 四维（认知）」生成一份定制课程——不是模板，所有模块都围绕你的领域判断力构建，且每个模块都明确标出训练 FLCA 的哪个维度。
        </p>
        <FlcaPrimer />
      </header>

      <form className="form" onSubmit={onGenerate}>
        <div className="grid">
          <label>
            <span>职业领域</span>
            <input
              type="text"
              placeholder="例：心血管科诊断 / 商业仲裁 / 工业品 B2B 销售"
              value={input.domain}
              onChange={(e) => setInput({ ...input, domain: e.target.value })}
              required
            />
          </label>

          <label>
            <span>行业年限</span>
            <input
              type="number"
              min={0}
              max={50}
              value={input.years}
              onChange={(e) =>
                setInput({ ...input, years: Number(e.target.value) })
              }
              required
            />
          </label>

          <label>
            <span>深度档位</span>
            <select
              value={input.track}
              onChange={(e) =>
                setInput({ ...input, track: e.target.value as Track })
              }
            >
              <option value="fast">快轨 · 2 周 / ~40h</option>
              <option value="standard">标准 · 4 周 / ~80h</option>
              <option value="deep">深轨 · 8 周 / ~160h</option>
            </select>
          </label>

          <label>
            <span>技术背景</span>
            <select
              value={input.techLevel}
              onChange={(e) =>
                setInput({ ...input, techLevel: e.target.value as TechLevel })
              }
            >
              <option value="beginner">零代码经验</option>
              <option value="intermediate">会用脚本 / 偶尔写代码</option>
              <option value="advanced">工程师 / 系统设计经验</option>
            </select>
          </label>
        </div>

        <label className="block">
          <span>你现在最想用 AI 解决的一个具体问题</span>
          <textarea
            rows={3}
            placeholder="越具体越好——一个真实的、本周或本月正在处理的任务"
            value={input.problem}
            onChange={(e) => setInput({ ...input, problem: e.target.value })}
            required
          />
        </label>

        <details className="apikey">
          <summary>
            Anthropic API Key{" "}
            <span className="hint">
              （留空将生成 demo 样例；填写后实时调用 Claude 生成定制课程；只存浏览器本地）
            </span>
          </summary>
          <input
            type="password"
            placeholder="sk-ant-..."
            value={apiKey}
            onChange={(e) => saveKey(e.target.value)}
          />
        </details>

        <div className="actions">
          <button type="submit" disabled={loading} className="primary">
            {loading
              ? "生成中…"
              : apiKey
                ? "调用 Claude 生成定制课程"
                : "生成（demo 模式）"}
          </button>
          <button type="button" onClick={onDemo} className="ghost">
            看一份样例
          </button>
        </div>

        {error && <p className="error">⚠ {error}</p>}
      </form>

      {course && <CourseView course={course} />}

      <footer className="footer">
        <p>
          AI Practitioner Studio · 由 Expound Labs 设计 · 不承诺就业，承诺位置感
        </p>
        <p>
          认知框架基于{" "}
          <a
            href="https://github.com/EskilXu/FLCA"
            target="_blank"
            rel="noreferrer"
          >
            FLCA · Four-Layer Cognitive Architecture
          </a>
        </p>
      </footer>
    </div>
  )
}

function CourseView({ course }: { course: Course }) {
  const coverage = computeCoverage(course)

  return (
    <article className="course">
      <header>
        <p className="kicker">{course.meta.title}</p>
        <h2>{course.meta.targetAudience}</h2>
        <p className="duration">
          {course.meta.duration} · {trackName(course.meta.track)}
        </p>
      </header>

      <section className="positioning">
        <h3>你的位置</h3>
        <p>{course.positioning}</p>
      </section>

      {course.flcaTarget && <FlcaTargetCard course={course} />}

      <section className="layers">
        <h3>课程结构</h3>
        {course.layers.map((layer) => (
          <div key={layer.layer} className="layer">
            <header>
              <span className="layer-tag">Layer {layer.layer}</span>
              <h4>{layer.title}</h4>
              <span className="duration">{layer.duration}</span>
            </header>
            <ul>
              {layer.modules.map((m, i) => (
                <li key={i} className="module">
                  <div className="module-head">
                    <h5>{m.title}</h5>
                    <DimensionTags dimensions={m.dimensions || []} />
                  </div>
                  <p>{m.description}</p>
                  <dl>
                    <dt>工具</dt>
                    <dd>{m.tools.join(" · ")}</dd>
                    <dt>Human checkpoint</dt>
                    <dd>{m.humanCheckpoint}</dd>
                    {m.deliverable && (
                      <>
                        <dt>产出</dt>
                        <dd>{m.deliverable}</dd>
                      </>
                    )}
                  </dl>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <CoverageMatrix course={course} coverage={coverage} />

      <section className="position-statement">
        <h3>结营 · 位置陈述</h3>
        <p className="template">{course.finalPositionStatement.template}</p>
        <p className="example">{course.finalPositionStatement.example}</p>
      </section>

      <section className="risks">
        <h3>不适合的人（请认真读）</h3>
        <ul>
          {course.riskWarnings.map((w, i) => (
            <li key={i}>{w}</li>
          ))}
        </ul>
      </section>
    </article>
  )
}

function FlcaPrimer() {
  return (
    <details className="flca-primer">
      <summary>
        什么是 FLCA · Four-Layer Cognitive Architecture
        <span className="hint">（点开看四维结构）</span>
      </summary>
      <p className="primer-lead">
        前提：<strong>幻觉在校准过的生成系统里结构性不可消除</strong>——它是数学后果，不是工程缺陷。问题不是消灭幻觉，而是按领域错误成本分级地处置后果。FLCA 用四个非冗余维度组织干预，缺一个就漏掉一类失败模式。
      </p>
      <div className="primer-grid">
        {ALL_DIMENSIONS.map((d) => (
          <div key={d} className="primer-cell">
            <span
              className="dim-tag"
              style={{ background: DIMENSION_META[d].color }}
            >
              {d}
            </span>
            <strong>{DIMENSION_META[d].name}</strong>
            <span className="tagline">{DIMENSION_META[d].tagline}</span>
          </div>
        ))}
      </div>
    </details>
  )
}

function FlcaTargetCard({ course }: { course: Course }) {
  const target = course.flcaTarget
  return (
    <section className="flca-target">
      <h3>FLCA 目标定位</h3>
      <div className="hedging">
        <span className="hedging-level">{target.hedgingLevel}</span>
        <div>
          <p className="rationale">{target.rationale}</p>
          <p className="priority">
            <span className="muted">优先维度：</span>
            <DimensionTags dimensions={target.priorityDimensions} />
          </p>
        </div>
      </div>
    </section>
  )
}

function DimensionTags({ dimensions }: { dimensions: FlcaDimension[] }) {
  if (!dimensions.length) return null
  return (
    <span className="dim-tags">
      {dimensions.map((d) => (
        <span
          key={d}
          className="dim-tag"
          style={{ background: DIMENSION_META[d].color }}
          title={`${DIMENSION_META[d].name} · ${DIMENSION_META[d].tagline}`}
        >
          {d}
        </span>
      ))}
    </span>
  )
}

function CoverageMatrix({
  course,
  coverage,
}: {
  course: Course
  coverage: ReturnType<typeof computeCoverage>
}) {
  return (
    <section className="coverage">
      <h3>FLCA 覆盖检查</h3>
      <div className="coverage-grid">
        {ALL_DIMENSIONS.map((d) => {
          const count = coverage.counts[d]
          const priority = course.flcaTarget?.priorityDimensions.includes(d)
          return (
            <div
              key={d}
              className={`coverage-cell ${count === 0 ? "gap" : ""} ${priority ? "priority" : ""}`}
            >
              <span
                className="dim-tag"
                style={{ background: DIMENSION_META[d].color }}
              >
                {d}
              </span>
              <strong>{DIMENSION_META[d].name}</strong>
              <span className="count">
                {count} 个模块{priority && " · 优先维度"}
              </span>
            </div>
          )
        })}
      </div>
      {coverage.isComplete ? (
        <p className="coverage-verdict ok">
          ✓ 四个维度都有覆盖，课程结构完整。
        </p>
      ) : (
        <p className="coverage-verdict gap">
          ⚠ 缺少维度：{coverage.missing.join(" / ")}。这意味着对应类型的失败模式在本课程里没有被显式处理——
          {course.flcaTarget?.hedgingLevel === "H4"
            ? "在 H4 部署等级下这是硬伤。"
            : "需要补一个模块或者降级 hedging target。"}
        </p>
      )}
    </section>
  )
}

function trackName(track: Track): string {
  return { fast: "快轨", standard: "标准", deep: "深轨" }[track]
}

export default App
