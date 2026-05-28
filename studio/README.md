# AI Practitioner Studio — 课程生成器

定制课程生成工具。输入职业领域、年限、想解决的问题，输出一份基于「三层螺旋」结构的课程方案。

## 跑起来

```bash
npm install
npm run dev    # http://localhost:5173
npm run build  # 产 dist/
```

## 用法

- **Demo 模式**：不填 API key 也能用，返回一份手写样例
- **真实生成**：填入 Anthropic API key（存 localStorage，仅浏览器本地），调用 Claude 实时生成

## 文件

- `src/App.tsx` — UI + 状态
- `src/lib/prompts.ts` — 系统提示词（包含三条核心原则 + 三层螺旋 + 风险提示）
- `src/lib/anthropic.ts` — Anthropic SDK 调用（浏览器直连，开了 prompt caching）
- `src/lib/parseJson.ts` — 鲁棒 JSON 提取（修复了 `​```json {` 空格 bug）
- `src/lib/demo.ts` — 无 key 时的样例课程
- `src/types.ts` — Course schema
