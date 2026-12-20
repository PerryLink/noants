<script setup lang="ts">
import {
  CheckCircle2,
  ExternalLink,
  Filter,
  GitPullRequest,
  Globe,
  HeartHandshake,
  LayoutGrid,
  Moon,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Table2,
  XCircle,
} from "lucide-vue-next";
import { computed, reactive, ref } from "vue";
import AdoptionModal from "./components/AdoptionModal.vue";
import { LICENSES } from "./data/licenses";
import { SPONSOR_CONFIG } from "./data/sponsor";
import {
  CLAUDE_POLICY_LABELS,
  FAMILY_LABELS,
  triLabel,
  UI,
  type Lang,
} from "./i18n";
import type {
  BaseFamily,
  LicenseEntry,
  ThirdPartyClaudePolicy,
  TriState,
} from "./types/license";

const lang = ref<Lang>(
  (() => {
    try {
      const saved = localStorage.getItem("antfree-lang");
      if (saved === "zh" || saved === "en") return saved;
    } catch {}
    return "en";
  })()
);

const isDark = ref<boolean>(document.documentElement.classList.contains("dark"));
const viewMode = ref<"cards" | "matrix">("cards");
const searchQuery = ref<string>("");
const selectedLicense = ref<LicenseEntry | null>(null);

const selectedFamilies = ref<BaseFamily[]>([]);
const selectedClaudePolicies = ref<ThirdPartyClaudePolicy[]>([]);

const boolFilters = reactive({
  closedSourceCommercial: false,
  patentGrant: false,
  coversModelWeights: false,
  nonClaudeInClaudeCode: false,
  nonContentTelemetryCarveout: false,
  euTdmOptOut: false,
  curePeriod30d: false,
  trademarkClean: false,
  includesAgentGuards: false,
});

const t = computed(() => UI[lang.value]);

const ALL_FAMILIES: BaseFamily[] = [
  "mit",
  "apache-2.0",
  "bsd",
  "agpl",
  "viral",
  "multi",
];

const ALL_CLAUDE_POLICIES: ThirdPartyClaudePolicy[] = [
  "independent-allowed",
  "content-boundary",
  "strict-tool-ban",
  "configurable",
];

function toggleTheme() {
  isDark.value = !isDark.value;
  document.documentElement.classList.toggle("dark", isDark.value);
  try {
    localStorage.setItem("antfree-theme", isDark.value ? "dark" : "light");
  } catch {}
}

function toggleLang() {
  lang.value = lang.value === "en" ? "zh" : "en";
  try {
    localStorage.setItem("antfree-lang", lang.value);
  } catch {}
}

function toggleFamily(fam: BaseFamily) {
  const idx = selectedFamilies.value.indexOf(fam);
  if (idx >= 0) selectedFamilies.value.splice(idx, 1);
  else selectedFamilies.value.push(fam);
}

function toggleClaudePolicy(pol: ThirdPartyClaudePolicy) {
  const idx = selectedClaudePolicies.value.indexOf(pol);
  if (idx >= 0) selectedClaudePolicies.value.splice(idx, 1);
  else selectedClaudePolicies.value.push(pol);
}

const activeFilterCount = computed(() => {
  let n = selectedFamilies.value.length + selectedClaudePolicies.value.length;
  if (searchQuery.value.trim()) n += 1;
  for (const v of Object.values(boolFilters)) {
    if (v) n += 1;
  }
  return n;
});

function resetFilters() {
  searchQuery.value = "";
  selectedFamilies.value = [];
  selectedClaudePolicies.value = [];
  boolFilters.closedSourceCommercial = false;
  boolFilters.patentGrant = false;
  boolFilters.coversModelWeights = false;
  boolFilters.nonClaudeInClaudeCode = false;
  boolFilters.nonContentTelemetryCarveout = false;
  boolFilters.euTdmOptOut = false;
  boolFilters.curePeriod30d = false;
  boolFilters.trademarkClean = false;
  boolFilters.includesAgentGuards = false;
}

const filteredLicenses = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return LICENSES.filter((lic) => {
    if (q) {
      const hay = [
        lic.name,
        lic.version,
        lic.spdxRef,
        lic.author,
        lic.repo,
        lic.baseLabel.en,
        lic.baseLabel.zh,
        lic.summary.en,
        lic.summary.zh,
        lic.anthropicScope.thirdPartyClaudeNote.en,
        lic.anthropicScope.thirdPartyClaudeNote.zh,
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    if (
      selectedFamilies.value.length > 0 &&
      !selectedFamilies.value.some((f) => lic.baseFamilies.includes(f))
    ) {
      return false;
    }

    if (
      selectedClaudePolicies.value.length > 0 &&
      !selectedClaudePolicies.value.includes(lic.anthropicScope.thirdPartyClaude)
    ) {
      return false;
    }

    if (boolFilters.closedSourceCommercial && lic.terms.closedSourceCommercial !== "yes") {
      return false;
    }
    if (boolFilters.patentGrant && lic.terms.patentGrant !== "yes") {
      return false;
    }
    if (boolFilters.coversModelWeights && !lic.terms.coversModelWeights) {
      return false;
    }
    if (
      boolFilters.nonClaudeInClaudeCode &&
      lic.anthropicScope.nonClaudeInClaudeCode !== "yes"
    ) {
      return false;
    }
    if (
      boolFilters.nonContentTelemetryCarveout &&
      lic.anthropicScope.nonContentTelemetryCarveout !== "yes"
    ) {
      return false;
    }
    if (boolFilters.euTdmOptOut && !lic.anthropicScope.euTdmOptOut) {
      return false;
    }
    if (boolFilters.curePeriod30d && !lic.terms.curePeriod30d) {
      return false;
    }
    if (boolFilters.trademarkClean && !lic.terms.trademarkClean) {
      return false;
    }
    if (boolFilters.includesAgentGuards && !lic.terms.includesAgentGuards) {
      return false;
    }

    return true;
  });
});

const stats = computed(() => ({
  total: LICENSES.length,
  closedOk: LICENSES.filter((l) => l.terms.closedSourceCommercial === "yes").length,
  strictApiOrTool: LICENSES.filter(
    (l) =>
      l.anthropicScope.thirdPartyClaude === "content-boundary" ||
      l.anthropicScope.thirdPartyClaude === "strict-tool-ban" ||
      l.anthropicScope.thirdPartyClaude === "configurable"
  ).length,
  weights: LICENSES.filter((l) => l.terms.coversModelWeights).length,
}));

function triTone(v: TriState): "ok" | "warn" | "danger" {
  if (v === "yes") return "ok";
  if (v === "partial") return "warn";
  return "danger";
}

function displayName(lic: LicenseEntry): string {
  return lic.name.includes(lic.version) ? lic.name : `${lic.name} ${lic.version}`;
}

function boolTone(v: boolean): "ok" | "neutral" {
  return v ? "ok" : "neutral";
}

function boolText(v: boolean): string {
  return v ? (lang.value === "en" ? "Yes" : "支持") : lang.value === "en" ? "No" : "无";
}
</script>

<template>
  <div class="shell">
    <!-- Top Bar -->
    <header class="topbar">
      <div class="container topbar-inner">
        <div class="brand">
          <img src="/favicon.svg" alt="AntFree icon" class="brand-icon" width="28" height="28" />
          <div>
            <div class="brand-row">
              <span class="brand-name">AntFree</span>
              <span class="host-pill mono">{{ SPONSOR_CONFIG.currentHost }}</span>
            </div>
            <p class="brand-tagline">{{ t.tagline }}</p>
          </div>
        </div>

        <div class="topbar-actions">
          <button type="button" class="tool-btn" @click="toggleLang">
            <Globe :size="15" :stroke-width="1.7" />
            <span>{{ lang === "en" ? "中文" : "EN" }}</span>
          </button>
          <button
            type="button"
            class="tool-btn"
            :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
            @click="toggleTheme"
          >
            <Sun v-if="isDark" :size="15" :stroke-width="1.7" />
            <Moon v-else :size="15" :stroke-width="1.7" />
          </button>
          <a
            :href="`${SPONSOR_CONFIG.repoUrl}/pulls`"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-accent"
          >
            <GitPullRequest :size="14" :stroke-width="1.8" />
            <span>{{ t.submitPr }}</span>
          </a>
        </div>
      </div>
    </header>

    <main class="container main-content">
      <!-- Top Control-Plane KPI Strip -->
      <section class="kpi-strip" aria-label="Directory summary">
        <div class="kpi-card">
          <span class="kpi-label">{{ t.statLicenses }}</span>
          <span class="kpi-value">{{ stats.total }}</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">{{ t.statPermissive }}</span>
          <span class="kpi-value">{{ stats.closedOk }}</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">{{ t.statStrictTool }}</span>
          <span class="kpi-value">{{ stats.strictApiOrTool }}</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">{{ t.statWeights }}</span>
          <span class="kpi-value">{{ stats.weights }}</span>
        </div>
      </section>

      <!-- Filter Workbench -->
      <section class="workbench">
        <div class="wb-top">
          <div class="search-box">
            <Search :size="15" :stroke-width="1.7" class="search-icon" />
            <input
              v-model="searchQuery"
              type="search"
              class="search-input"
              :placeholder="t.searchPlaceholder"
            />
          </div>

          <div class="wb-right">
            <span class="match-count">
              {{ t.showingPrefix }} <strong>{{ filteredLicenses.length }}</strong> {{ t.of }}
              {{ LICENSES.length }} {{ t.licensesUnit }}
            </span>

            <button
              v-if="activeFilterCount > 0"
              type="button"
              class="reset-btn"
              @click="resetFilters"
            >
              <RotateCcw :size="13" :stroke-width="1.7" />
              <span>{{ t.resetFilters }} ({{ activeFilterCount }})</span>
            </button>

            <div class="seg-control" role="tablist">
              <button
                type="button"
                class="seg-btn"
                :class="{ active: viewMode === 'cards' }"
                @click="viewMode = 'cards'"
              >
                <LayoutGrid :size="14" :stroke-width="1.7" />
                <span>{{ t.viewCards }}</span>
              </button>
              <button
                type="button"
                class="seg-btn"
                :class="{ active: viewMode === 'matrix' }"
                @click="viewMode = 'matrix'"
              >
                <Table2 :size="14" :stroke-width="1.7" />
                <span>{{ t.viewMatrix }}</span>
              </button>
            </div>
          </div>
        </div>

        <div class="filter-well">
          <!-- Classic Base Families -->
          <div class="filter-row">
            <div class="filter-label">
              <Filter :size="13" :stroke-width="1.7" />
              <span>{{ t.filterBase }}</span>
            </div>
            <div class="pill-group">
              <button
                v-for="fam in ALL_FAMILIES"
                :key="fam"
                type="button"
                class="filter-pill"
                :class="{ active: selectedFamilies.includes(fam) }"
                @click="toggleFamily(fam)"
              >
                {{ FAMILY_LABELS[fam][lang] }}
              </button>
            </div>
          </div>

          <!-- Anthropic / Claude Policy -->
          <div class="filter-row">
            <div class="filter-label">
              <ShieldCheck :size="13" :stroke-width="1.7" />
              <span>{{ t.filterAnthropic }}</span>
            </div>
            <div class="pill-group">
              <button
                v-for="pol in ALL_CLAUDE_POLICIES"
                :key="pol"
                type="button"
                class="filter-pill"
                :class="[
                  { active: selectedClaudePolicies.includes(pol) },
                  `tone-${CLAUDE_POLICY_LABELS[pol].tone}`,
                ]"
                @click="toggleClaudePolicy(pol)"
              >
                {{ CLAUDE_POLICY_LABELS[pol][lang] }}
              </button>
            </div>
          </div>

          <!-- Permissions & Safeguards -->
          <div class="filter-row">
            <div class="filter-label">
              <SlidersHorizontal :size="13" :stroke-width="1.7" />
              <span>{{ t.filterTerms }}</span>
            </div>
            <div class="pill-group">
              <button
                type="button"
                class="filter-pill"
                :class="{ active: boolFilters.closedSourceCommercial }"
                @click="boolFilters.closedSourceCommercial = !boolFilters.closedSourceCommercial"
              >
                {{ t.fClosedSource }}
              </button>
              <button
                type="button"
                class="filter-pill"
                :class="{ active: boolFilters.patentGrant }"
                @click="boolFilters.patentGrant = !boolFilters.patentGrant"
              >
                {{ t.fPatent }}
              </button>
              <button
                type="button"
                class="filter-pill"
                :class="{ active: boolFilters.coversModelWeights }"
                @click="boolFilters.coversModelWeights = !boolFilters.coversModelWeights"
              >
                {{ t.fWeights }}
              </button>
              <button
                type="button"
                class="filter-pill"
                :class="{ active: boolFilters.nonClaudeInClaudeCode }"
                @click="boolFilters.nonClaudeInClaudeCode = !boolFilters.nonClaudeInClaudeCode"
              >
                {{ t.fNonClaudeCC }}
              </button>
              <button
                type="button"
                class="filter-pill"
                :class="{ active: boolFilters.nonContentTelemetryCarveout }"
                @click="boolFilters.nonContentTelemetryCarveout = !boolFilters.nonContentTelemetryCarveout"
              >
                {{ t.fTelemetryCarveout }}
              </button>
              <button
                type="button"
                class="filter-pill"
                :class="{ active: boolFilters.euTdmOptOut }"
                @click="boolFilters.euTdmOptOut = !boolFilters.euTdmOptOut"
              >
                {{ t.fEuTdm }}
              </button>
              <button
                type="button"
                class="filter-pill"
                :class="{ active: boolFilters.curePeriod30d }"
                @click="boolFilters.curePeriod30d = !boolFilters.curePeriod30d"
              >
                {{ t.fCure30d }}
              </button>
              <button
                type="button"
                class="filter-pill"
                :class="{ active: boolFilters.trademarkClean }"
                @click="boolFilters.trademarkClean = !boolFilters.trademarkClean"
              >
                {{ t.fTrademarkClean }}
              </button>
              <button
                type="button"
                class="filter-pill"
                :class="{ active: boolFilters.includesAgentGuards }"
                @click="boolFilters.includesAgentGuards = !boolFilters.includesAgentGuards"
              >
                {{ t.fAgentGuards }}
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Empty State -->
      <section v-if="filteredLicenses.length === 0" class="empty-card">
        <h3>{{ t.noMatchesTitle }}</h3>
        <p>{{ t.noMatchesDesc }}</p>
        <button type="button" class="btn-secondary" @click="resetFilters">
          <RotateCcw :size="14" :stroke-width="1.7" />
          <span>{{ t.resetFilters }}</span>
        </button>
      </section>

      <!-- Cards View -->
      <section v-else-if="viewMode === 'cards'" class="card-grid">
        <article v-for="lic in filteredLicenses" :key="lic.id" class="lic-card">
          <div class="lic-head">
            <div>
              <h2 class="lic-name">{{ displayName(lic) }}</h2>
              <div class="lic-meta">
                <code class="spdx-tag">{{ lic.spdxRef }}</code>
                <span class="meta-dot">·</span>
                <span>{{ lic.author }}</span>
              </div>
            </div>
            <span
              class="status-badge"
              :class="`badge-${CLAUDE_POLICY_LABELS[lic.anthropicScope.thirdPartyClaude].tone}`"
            >
              {{
                lang === "en"
                  ? CLAUDE_POLICY_LABELS[lic.anthropicScope.thirdPartyClaude].shortEn
                  : CLAUDE_POLICY_LABELS[lic.anthropicScope.thirdPartyClaude].shortZh
              }}
            </span>
          </div>

          <div class="family-row">
            <span class="family-chip">{{ lic.baseLabel[lang] }}</span>
            <span
              class="mini-chip"
              :class="`badge-${triTone(lic.terms.closedSourceCommercial)}`"
            >
              {{ t.colClosed }}: {{ triLabel(lic.terms.closedSourceCommercial, lang) }}
            </span>
            <span class="mini-chip" :class="`badge-${triTone(lic.terms.patentGrant)}`">
              {{ t.colPatent }}: {{ triLabel(lic.terms.patentGrant, lang) }}
            </span>
            <span v-if="lic.terms.curePeriod30d" class="mini-chip badge-ok">
              {{ t.colCure }}
            </span>
            <span v-if="!lic.terms.trademarkClean" class="mini-chip badge-warn">
              {{ lang === "en" ? "Keeps upstream name" : "保留原品牌名" }}
            </span>
          </div>

          <p class="lic-summary">{{ lic.summary[lang] }}</p>

          <div class="policy-well">
            <div class="policy-well-title">{{ t.colClaude3p }}</div>
            <p class="policy-well-text">{{ lic.anthropicScope.thirdPartyClaudeNote[lang] }}</p>
            <div class="flag-row">
              <span class="flag-item">
                <CheckCircle2
                  v-if="lic.anthropicScope.nonClaudeInClaudeCode === 'yes'"
                  :size="13"
                  class="icon-ok"
                />
                <XCircle v-else :size="13" class="icon-danger" />
                {{ t.colNonClaudeCC }}
              </span>
              <span class="flag-item">
                <CheckCircle2 v-if="lic.terms.coversModelWeights" :size="13" class="icon-ok" />
                <XCircle v-else :size="13" class="icon-muted" />
                {{ t.colWeights }}
              </span>
              <span class="flag-item">
                <CheckCircle2 v-if="lic.anthropicScope.euTdmOptOut" :size="13" class="icon-ok" />
                <XCircle v-else :size="13" class="icon-muted" />
                {{ t.colEuTdm }}
              </span>
              <span class="flag-item">
                <CheckCircle2 v-if="lic.terms.includesAgentGuards" :size="13" class="icon-ok" />
                <XCircle v-else :size="13" class="icon-muted" />
                CLAUDE.md / AGENTS.md
              </span>
            </div>
          </div>

          <div class="lic-actions">
            <button type="button" class="btn-primary-sm" @click="selectedLicense = lic">
              {{ t.inspectKit }}
            </button>
            <div class="lic-links">
              <a :href="lic.repoUrl" target="_blank" rel="noopener noreferrer" class="link-btn">
                <span>{{ t.sourceRepo }}</span>
                <ExternalLink :size="12" :stroke-width="1.7" />
              </a>
              <a
                :href="lic.rawLicenseUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="link-btn"
              >
                <span>{{ t.rawLicense }}</span>
                <ExternalLink :size="12" :stroke-width="1.7" />
              </a>
            </div>
          </div>
        </article>
      </section>

      <!-- Side-by-Side Comparison Matrix -->
      <section v-else class="matrix-card">
        <div class="matrix-scroll">
          <table class="matrix-table">
            <thead>
              <tr>
                <th class="sticky-col">{{ t.colLicense }}</th>
                <th>{{ t.colBase }}</th>
                <th>{{ t.colClaude3p }}</th>
                <th>{{ t.colNonClaudeCC }}</th>
                <th>{{ t.colTelemetry }}</th>
                <th>{{ t.colClosed }}</th>
                <th>{{ t.colPatent }}</th>
                <th>{{ t.colWeights }}</th>
                <th>{{ t.colEuTdm }}</th>
                <th>{{ t.colCure }}</th>
                <th>{{ t.colTrademark }}</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="lic in filteredLicenses"
                :key="lic.id"
                class="matrix-row"
                @click="selectedLicense = lic"
              >
                <td class="sticky-col">
                  <div class="m-name">{{ displayName(lic) }}</div>
                  <code class="m-spdx">{{ lic.spdxRef }}</code>
                </td>
                <td>{{ lic.baseLabel[lang] }}</td>
                <td>
                  <span
                    class="status-badge"
                    :class="`badge-${CLAUDE_POLICY_LABELS[lic.anthropicScope.thirdPartyClaude].tone}`"
                  >
                    {{
                      lang === "en"
                        ? CLAUDE_POLICY_LABELS[lic.anthropicScope.thirdPartyClaude].shortEn
                        : CLAUDE_POLICY_LABELS[lic.anthropicScope.thirdPartyClaude].shortZh
                    }}
                  </span>
                </td>
                <td>
                  <span
                    class="cell-pill"
                    :class="`badge-${triTone(lic.anthropicScope.nonClaudeInClaudeCode)}`"
                  >
                    {{ triLabel(lic.anthropicScope.nonClaudeInClaudeCode, lang) }}
                  </span>
                </td>
                <td>
                  <span
                    class="cell-pill"
                    :class="`badge-${triTone(lic.anthropicScope.nonContentTelemetryCarveout)}`"
                  >
                    {{ triLabel(lic.anthropicScope.nonContentTelemetryCarveout, lang) }}
                  </span>
                </td>
                <td>
                  <span
                    class="cell-pill"
                    :class="`badge-${triTone(lic.terms.closedSourceCommercial)}`"
                  >
                    {{ triLabel(lic.terms.closedSourceCommercial, lang) }}
                  </span>
                </td>
                <td>
                  <span class="cell-pill" :class="`badge-${triTone(lic.terms.patentGrant)}`">
                    {{ triLabel(lic.terms.patentGrant, lang) }}
                  </span>
                </td>
                <td>
                  <span class="cell-pill" :class="`badge-${boolTone(lic.terms.coversModelWeights)}`">
                    {{ boolText(lic.terms.coversModelWeights) }}
                  </span>
                </td>
                <td>
                  <span class="cell-pill" :class="`badge-${boolTone(lic.anthropicScope.euTdmOptOut)}`">
                    {{ boolText(lic.anthropicScope.euTdmOptOut) }}
                  </span>
                </td>
                <td>
                  <span class="cell-pill" :class="`badge-${boolTone(lic.terms.curePeriod30d)}`">
                    {{ boolText(lic.terms.curePeriod30d) }}
                  </span>
                </td>
                <td>
                  <span
                    class="cell-pill"
                    :class="lic.terms.trademarkClean ? 'badge-ok' : 'badge-warn'"
                  >
                    {{ boolText(lic.terms.trademarkClean) }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Restrained Domain & Hosting Sponsor Band -->
      <section class="sponsor-card">
        <div class="sponsor-left">
          <div class="sponsor-head">
            <HeartHandshake :size="16" :stroke-width="1.7" class="sponsor-icon" />
            <span class="sponsor-badge">{{ t.sponsorBadge }}</span>
            <h3 class="sponsor-title">{{ t.sponsorTitle }}</h3>
          </div>
          <p class="sponsor-body">{{ t.sponsorBody }}</p>
        </div>
        <div class="sponsor-actions">
          <template v-if="SPONSOR_CONFIG.links.length > 0">
            <a
              v-for="s in SPONSOR_CONFIG.links"
              :key="s.id"
              :href="s.url"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-accent"
            >
              <span>{{ s.label[lang] }}</span>
              <ExternalLink :size="13" :stroke-width="1.7" />
            </a>
          </template>
          <a
            v-else
            :href="SPONSOR_CONFIG.repoUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-secondary"
          >
            <span>{{ t.sponsorSoon }}</span>
            <ExternalLink :size="13" :stroke-width="1.7" />
          </a>
        </div>
      </section>
    </main>

    <footer class="footer">
      <div class="container footer-inner">
        <p class="footer-note">{{ t.footerDisclaimer }}</p>
        <p class="footer-pr">
          {{ t.prHint }} ·
          <a :href="SPONSOR_CONFIG.repoUrl" target="_blank" rel="noopener noreferrer">
            github.com/sakura-madoromi/antfree
          </a>
        </p>
      </div>
    </footer>

    <AdoptionModal
      v-if="selectedLicense"
      :license="selectedLicense"
      :lang="lang"
      @close="selectedLicense = null"
    />
  </div>
</template>

<style scoped>
.shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.container {
  width: min(1240px, calc(100% - 32px));
  margin: 0 auto;
}

/* Topbar */
.topbar {
  position: sticky;
  top: 0;
  z-index: 30;
  background: var(--bg-popover);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border-subtle);
}

.topbar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 0;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.brand-icon {
  flex-shrink: 0;
  border-radius: 7px;
}

.brand-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.brand-name {
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.host-pill {
  font-size: 11px;
  color: var(--text-muted);
  background: var(--bg-well);
  border: 1px solid var(--border-subtle);
  padding: 1px 7px;
  border-radius: 999px;
}

.brand-tagline {
  margin: 1px 0 0;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.topbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.tool-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 32px;
  padding: 0 10px;
  border-radius: 8px;
  background: var(--bg-card);
  border: 1px solid var(--border-card);
  border-top-color: var(--border-card-top);
  border-bottom-color: var(--border-card-bottom);
  cursor: pointer;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--text-primary);
  transition: background 120ms ease, border-color 120ms ease;
}

.tool-btn:hover {
  background: var(--bg-card-hover);
  border-color: var(--accent-border);
}

.btn-accent {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border-radius: 8px;
  background: var(--accent);
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
  transition: background 140ms var(--ease-decel);
}

html.dark .btn-accent {
  color: #091716;
}

.btn-accent:hover {
  background: var(--accent-hover);
  text-decoration: none;
}

/* Main */
.main-content {
  flex: 1;
  padding: 20px 0 32px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* KPI Strip */
.kpi-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.kpi-card {
  background: var(--bg-card);
  border: 1px solid var(--border-card);
  border-top-color: var(--border-card-top);
  border-bottom-color: var(--border-card-bottom);
  border-radius: 12px;
  padding: 12px 16px;
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.kpi-label {
  font-size: 12px;
  color: var(--text-secondary);
}

.kpi-value {
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}

/* Filter Workbench */
.workbench {
  background: var(--bg-card);
  border: 1px solid var(--border-card);
  border-top-color: var(--border-card-top);
  border-bottom-color: var(--border-card-bottom);
  border-radius: 14px;
  padding: 14px 16px 16px;
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.wb-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.search-box {
  position: relative;
  flex: 1 1 320px;
  max-width: 480px;
}

.search-icon {
  position: absolute;
  left: 11px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
}

.search-input {
  width: 100%;
  height: 36px;
  padding: 0 12px 0 34px;
  border-radius: 8px;
  background: var(--bg-well);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  font-size: 13.5px;
  outline: none;
  transition: border-color 140ms ease, background 140ms ease;
}

.search-input:focus {
  border-color: var(--accent);
  background: var(--bg-card);
}

.wb-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.match-count {
  font-size: 12.5px;
  color: var(--text-secondary);
}

.reset-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding: 0 10px;
  border-radius: 7px;
  border: 1px solid var(--danger-border);
  background: var(--danger-bg);
  color: var(--danger-text);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}

.seg-control {
  display: inline-flex;
  padding: 3px;
  border-radius: 9px;
  background: var(--bg-well);
  border: 1px solid var(--border-subtle);
}

.seg-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 11px;
  border-radius: 6px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background 140ms var(--ease-decel), color 140ms ease;
}

.seg-btn.active {
  background: var(--bg-card);
  color: var(--text-primary);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}

.filter-well {
  background: var(--bg-well);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.filter-row {
  display: grid;
  grid-template-columns: 185px minmax(0, 1fr);
  gap: 10px;
  align-items: start;
}

.filter-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  padding-top: 5px;
}

.pill-group {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.filter-pill {
  border: 1px solid var(--border-card);
  background: var(--bg-card);
  color: var(--text-secondary);
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 140ms var(--ease-decel);
}

.filter-pill:hover {
  border-color: var(--accent-border);
  color: var(--text-primary);
}

.filter-pill.active {
  background: var(--accent-soft);
  border-color: var(--accent);
  color: var(--accent-text);
  font-weight: 600;
}

.filter-pill.tone-danger.active {
  background: var(--danger-bg);
  border-color: var(--danger-border);
  color: var(--danger-text);
}

.filter-pill.tone-warn.active {
  background: var(--warn-bg);
  border-color: var(--warn-border);
  color: var(--warn-text);
}

.filter-pill.tone-ok.active {
  background: var(--ok-bg);
  border-color: var(--ok-border);
  color: var(--ok-text);
}

/* Cards */
.card-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.lic-card {
  background: var(--bg-card);
  border: 1px solid var(--border-card);
  border-top-color: var(--border-card-top);
  border-bottom-color: var(--border-card-bottom);
  border-radius: 14px;
  padding: 16px 18px;
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  gap: 11px;
  transition: border-color 160ms var(--ease-decel), transform 160ms var(--ease-decel);
}

.lic-card:hover {
  border-color: var(--accent-border);
}

.lic-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.lic-name {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.3;
}

.lic-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
  font-size: 12px;
  color: var(--text-muted);
  flex-wrap: wrap;
}

.spdx-tag {
  font-size: 11.5px;
  padding: 1px 6px;
  border-radius: 5px;
  background: var(--bg-well);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
}

.status-badge,
.cell-pill,
.mini-chip,
.family-chip {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  white-space: nowrap;
  border: 1px solid transparent;
}

.family-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.family-chip {
  background: var(--accent-soft);
  border-color: var(--accent-border);
  color: var(--accent-text);
}

.badge-ok {
  background: var(--ok-bg);
  border-color: var(--ok-border);
  color: var(--ok-text);
}

.badge-warn {
  background: var(--warn-bg);
  border-color: var(--warn-border);
  color: var(--warn-text);
}

.badge-danger {
  background: var(--danger-bg);
  border-color: var(--danger-border);
  color: var(--danger-text);
}

.badge-neutral {
  background: var(--neutral-bg);
  border-color: var(--neutral-border);
  color: var(--neutral-text);
}

.lic-summary {
  margin: 0;
  font-size: 13.5px;
  color: var(--text-secondary);
}

.policy-well {
  background: var(--bg-well);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.policy-well-title {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.policy-well-text {
  margin: 0;
  font-size: 12.5px;
  color: var(--text-primary);
}

.flag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding-top: 4px;
  border-top: 1px solid var(--border-subtle);
}

.flag-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--text-secondary);
}

.icon-ok {
  color: var(--ok-text);
}

.icon-danger {
  color: var(--danger-text);
}

.icon-muted {
  color: var(--text-muted);
}

.lic-actions {
  margin-top: auto;
  padding-top: 4px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.btn-primary-sm {
  height: 32px;
  padding: 0 12px;
  border-radius: 8px;
  background: var(--accent-soft);
  border: 1px solid var(--accent-border);
  color: var(--accent-text);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background 140ms ease;
}

.btn-primary-sm:hover {
  background: var(--accent);
  color: #ffffff;
}

html.dark .btn-primary-sm:hover {
  color: #091716;
}

.lic-links {
  display: flex;
  align-items: center;
  gap: 12px;
}

.link-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.link-btn:hover {
  color: var(--accent-text);
}

/* Matrix Table */
.matrix-card {
  background: var(--bg-card);
  border: 1px solid var(--border-card);
  border-top-color: var(--border-card-top);
  border-bottom-color: var(--border-card-bottom);
  border-radius: 14px;
  box-shadow: var(--shadow-card);
  overflow: hidden;
}

.matrix-scroll {
  overflow-x: auto;
}

.matrix-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12.5px;
}

.matrix-table th,
.matrix-table td {
  padding: 10px 12px;
  text-align: left;
  border-bottom: 1px solid var(--border-subtle);
  white-space: nowrap;
}

.matrix-table th {
  background: var(--bg-well);
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
}

.sticky-col {
  position: sticky;
  left: 0;
  background: var(--bg-card);
  z-index: 2;
  border-right: 1px solid var(--border-subtle);
}

.matrix-table th.sticky-col {
  background: var(--bg-well);
  z-index: 3;
}

.matrix-row {
  cursor: pointer;
  transition: background 120ms ease;
}

.matrix-row:hover,
.matrix-row:hover .sticky-col {
  background: var(--bg-card-hover);
}

.m-name {
  font-weight: 600;
  color: var(--text-primary);
}

.m-spdx {
  font-size: 11px;
  color: var(--text-muted);
}

/* Empty State */
.empty-card {
  background: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 14px;
  padding: 36px 20px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.empty-card h3 {
  margin: 0;
  font-size: 16px;
}

.empty-card p {
  margin: 0 0 8px;
  color: var(--text-secondary);
}

/* Sponsor Card */
.sponsor-card {
  background: var(--bg-card);
  border: 1px solid var(--border-card);
  border-top-color: var(--border-card-top);
  border-bottom-color: var(--border-card-bottom);
  border-radius: 14px;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  flex-wrap: wrap;
}

.sponsor-left {
  flex: 1 1 420px;
}

.sponsor-head {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 4px;
}

.sponsor-icon {
  color: var(--accent-text);
}

.sponsor-badge {
  font-size: 11px;
  font-weight: 600;
  color: var(--accent-text);
  background: var(--accent-soft);
  border: 1px solid var(--accent-border);
  padding: 1px 8px;
  border-radius: 999px;
}

.sponsor-title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
}

.sponsor-body {
  margin: 0;
  font-size: 13px;
  color: var(--text-secondary);
}

.sponsor-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.btn-secondary {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 13px;
  border-radius: 8px;
  background: var(--bg-well);
  border: 1px solid var(--border-card);
  border-bottom-color: var(--border-card-bottom);
  color: var(--text-primary);
  font-size: 12.5px;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
}

.btn-secondary:hover {
  border-color: var(--accent-border);
  text-decoration: none;
}

/* Footer */
.footer {
  border-top: 1px solid var(--border-subtle);
  padding: 18px 0 28px;
}

.footer-inner {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 12px;
  color: var(--text-muted);
}

.footer-note,
.footer-pr {
  margin: 0;
}

@media (max-width: 960px) {
  .kpi-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .card-grid {
    grid-template-columns: 1fr;
  }
  .filter-row {
    grid-template-columns: 1fr;
    gap: 6px;
  }
}

@media (max-width: 600px) {
  .topbar-inner {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
