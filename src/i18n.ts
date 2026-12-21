import type { BaseFamily, ThirdPartyClaudePolicy, TriState } from "./types/license";

export type Lang = "en" | "zh";

export const FAMILY_LABELS: Record<BaseFamily, { en: string; zh: string }> = {
  mit: { en: "MIT", zh: "MIT 宽松" },
  "apache-2.0": { en: "Apache 2.0", zh: "Apache 2.0" },
  bsd: { en: "BSD-3", zh: "BSD-3" },
  mpl: { en: "MPL / File-Level Copyleft", zh: "MPL 文件级传染" },
  lgpl: { en: "LGPL / Library Copyleft", zh: "LGPL 库级弱传染" },
  agpl: { en: "AGPL / Network Copyleft", zh: "AGPL 网络强传染" },
  viral: { en: "Viral Exclusion", zh: "强传染排除" },
  attribution: { en: "Attribution / Content", zh: "署名 / 内容" },
  multi: { en: "Multi-Profile / Builder", zh: "多档套装 / 生成器" },
};

export const CLAUDE_POLICY_LABELS: Record<
  ThirdPartyClaudePolicy,
  { en: string; zh: string; shortEn: string; shortZh: string; tone: "ok" | "warn" | "danger" | "neutral" }
> = {
  "independent-allowed": {
    en: "3rd-party users free to choose tools",
    zh: "允许独立第三方自选工具",
    shortEn: "3rd-party tools free",
    shortZh: "第三方自选工具",
    tone: "ok",
  },
  "content-boundary": {
    en: "No Work content sent to Anthropic (non-Claude in Claude Code OK)",
    zh: "按内容传输划线（允许 Claude Code 跑非 Claude 模型）",
    shortEn: "Content-transmission boundary",
    shortZh: "内容传输边界",
    tone: "warn",
  },
  "strict-tool-ban": {
    en: "Strict ban on Claude & Claude Code (even switched models)",
    zh: "严格禁用 Claude 与 Claude Code（换模型也禁）",
    shortEn: "Strict Claude / CC ban",
    shortZh: "严禁 Claude / CC",
    tone: "danger",
  },
  configurable: {
    en: "Configurable (default open / optional strict tool ban)",
    zh: "可自由切换（默认放行 / 可选严禁工具）",
    shortEn: "Configurable",
    shortZh: "可配严格档",
    tone: "neutral",
  },
};

export function triLabel(v: TriState, lang: Lang): string {
  if (v === "yes") return lang === "en" ? "Yes" : "支持";
  if (v === "partial") return lang === "en" ? "Partial" : "视档位 / 部分";
  return lang === "en" ? "No" : "不支持";
}

export const UI = {
  en: {
    tagline: "Directory & comparison workbench for No-Anthropic / No-Claude source-available licenses",
    submitPr: "Submit via PR",
    statLicenses: "Indexed Licenses",
    statPermissive: "Closed-Source OK",
    statStrictTool: "Strict Tool / API Rules",
    statWeights: "Covers Model Weights",
    searchPlaceholder: "Search name, SPDX LicenseRef, author, repo, or clause...",
    filterBase: "Base Family",
    filterAnthropic: "Anthropic Rule",
    moreFilters: "More filters",
    filterTerms: "Additional Filters",
    resetFilters: "Reset filters",
    showingPrefix: "Showing",
    of: "of",
    licensesUnit: "licenses",
    viewCards: "Cards",
    viewMatrix: "Comparison Matrix",
    inspectKit: "Inspect & Adoption Kit",
    sourceRepo: "Repository",
    rawLicense: "Raw LICENSE",
    noMatchesTitle: "No matching licenses",
    noMatchesDesc: "Try relaxing one or more classic family or Anthropic policy filters.",
    // Filter toggles
    fClosedSource: "Closed-source commercial OK",
    fPatent: "Explicit patent grant",
    fWeights: "Covers model weights",
    fNonClaudeCC: "Non-Claude in Claude Code OK",
    fTelemetryCarveout: "Non-content telemetry / error-tracking OK",
    fEuTdm: "EU TDM Art. 4(3) opt-out",
    fCure30d: "30-day cure period",
    fTrademarkClean: "Trademark-clean name",
    fAgentGuards: "Includes CLAUDE.md / AGENTS.md",
    // Matrix columns
    colLicense: "License",
    colBase: "Base Family",
    colClaude3p: "3rd-Party Claude / CC",
    colNonClaudeCC: "Non-Claude in CC",
    colTelemetry: "Non-Content Telemetry",
    colClosed: "Closed Commercial",
    colPatent: "Patent Grant",
    colWeights: "Model Weights",
    colEuTdm: "EU TDM 4(3)",
    colCure: "30d Cure",
    colTrademark: "Trademark Clean",
    // Modal
    modalAnthropicTitle: "Anthropic / Claude Policy Breakdown",
    modalHighlights: "Key Strengths",
    modalCaveats: "Caveats & Notes",
    modalKitTitle: "Adoption Kit",
    tabInstall: "LICENSE",
    tabMetadata: "Package Metadata",
    tabAgents: "CLAUDE.md / AGENTS.md",
    tabRobots: "robots.txt & Badge",
    copy: "Copy",
    copied: "Copied",
    close: "Close",
    // Sponsor & Footer
    sponsorBadge: "Independent & Ad-Free",
    sponsorTitle: "Help fund a dedicated .dev domain",
    sponsorBody:
      "NoAnts is maintained independently on noants.madoromi.dev with zero ad trackers or sponsored rankings. If this comparison tool saved you legal-reading time, consider helping cover a dedicated .dev domain and hosting.",
    sponsorSoon: "Sponsor link coming soon — stars & license PRs welcome",
    footerDisclaimer:
      "All listed licenses are source-available (non-OSI) due to entity exclusions. Summaries are curated from each upstream repository for quick comparison and do not constitute legal advice — always read the authoritative LICENSE text.",
    prHint: "Maintain a NoAnt / MITNC-style license? Add a single JSON file under data/licenses/ via pull request.",
  },
  zh: {
    tagline: "面向 No-Anthropic / No-Claude 类源可用许可证的横向对比与选型工作台",
    submitPr: "提 PR 收录",
    statLicenses: "已收录许可证",
    statPermissive: "允许闭源商用",
    statStrictTool: "含端点 / 工具限制",
    statWeights: "显式覆盖模型权重",
    searchPlaceholder: "搜索名称、SPDX LicenseRef、作者、仓库或条款关键词...",
    filterBase: "基座分类",
    filterAnthropic: "Anthropic 规则",
    moreFilters: "更多条件",
    filterTerms: "细粒度筛选",
    resetFilters: "重置筛选",
    showingPrefix: "当前匹配",
    of: "/",
    licensesUnit: "款许可证",
    viewCards: "卡片视图",
    viewMatrix: "横向对比矩阵",
    inspectKit: "条款详情与四件套",
    sourceRepo: "仓库",
    rawLicense: "原文",
    noMatchesTitle: "没有同时满足全部条件的许可证",
    noMatchesDesc: "可以放宽部分基座标签或 Anthropic 限制筛选条件再试。",
    // Filter toggles
    fClosedSource: "允许闭源商用",
    fPatent: "含显式专利授权",
    fWeights: "显式覆盖模型权重",
    fNonClaudeCC: "允许 Claude Code 跑非 Claude 模型",
    fTelemetryCarveout: "豁免不含代码的更新/遥测/错误追踪",
    fEuTdm: "含欧盟 TDM 第 4(3) 条保留",
    fCure30d: "首次非故意违约 30 天恢复期",
    fTrademarkClean: "独立更名（无 Apache/GNU 商标残留）",
    fAgentGuards: "自带 CLAUDE.md / AGENTS.md 护栏",
    // Matrix columns
    colLicense: "许可证",
    colBase: "基座类型",
    colClaude3p: "第三方 Claude / CC 规则",
    colNonClaudeCC: "CC 跑非 Claude",
    colTelemetry: "无代码遥测/报错",
    colClosed: "闭源商用",
    colPatent: "专利授权",
    colWeights: "模型权重",
    colEuTdm: "欧盟 TDM",
    colCure: "30 天恢复",
    colTrademark: "商标清洁",
    // Modal
    modalAnthropicTitle: "对 Anthropic / Claude 的具体边界",
    modalHighlights: "主要优势与亮点",
    modalCaveats: "注意事项与局限",
    modalKitTitle: "开箱即用采用四件套",
    tabInstall: "拉取 LICENSE",
    tabMetadata: "包元数据配置",
    tabAgents: "CLAUDE.md / AGENTS.md",
    tabRobots: "robots.txt 与徽章",
    copy: "复制",
    copied: "已复制",
    close: "关闭",
    // Sponsor & Footer
    sponsorBadge: "独立维护 · 无追踪广告",
    sponsorTitle: "资助一个独立的 .dev 域名",
    sponsorBody:
      "NoAnts 目前由独立开发者托管在 noants.madoromi.dev，无商业推广排名、无广告追踪。如果这个横向筛选工作台帮你省下了翻条款的时间，欢迎小额资助一个独立的 .dev 域名与日常托管成本。",
    sponsorSoon: "赞助渠道即将上线 — 欢迎先点 Star 或提 PR 补充许可证",
    footerDisclaimer:
      "本目录收录的许可证均因包含主体排除条款而属于「源可用（Source-Available）」，不符合 OSI 开源定义。所有摘要均核自上游仓库以便快速对比，不构成法律意见，采用前请务必通读对应 LICENSE 英文原文。",
    prHint: "你维护了新的 NoAnt / MITNC 类许可证？只需在 data/licenses/ 下新增一个 JSON 文件提交 PR 即可自动收录。",
  },
} as const;
