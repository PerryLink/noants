<script setup lang="ts">
import {
  ChevronDown,
  ExternalLink,
  GitPullRequest,
  Globe,
  HeartHandshake,
  LayoutGrid,
  Moon,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sun,
  Table2,
} from "lucide-vue-next";
import { computed, reactive, ref } from "vue";
import AdoptionModal from "./components/AdoptionModal.vue";
import { LICENSES } from "./data/licenses";
import { SPONSOR_CONFIG } from "./data/sponsor";
import {
  CLAUDE_POLICY_LABELS,
  FAMILY_LABELS,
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
      const saved = localStorage.getItem("noants-lang");
      if (saved === "zh" || saved === "en") return saved;
    } catch {}
    return "en";
  })()
);

const isDark = ref<boolean>(document.documentElement.classList.contains("dark"));
const viewMode = ref<"cards" | "matrix">("cards");
const searchQuery = ref<string>("");
const selectedLicense = ref<LicenseEntry | null>(null);
const showMoreFilters = ref<boolean>(false);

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
  "mpl",
  "lgpl",
  "agpl",
  "viral",
  "attribution",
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
    localStorage.setItem("noants-theme", isDark.value ? "dark" : "light");
  } catch {}
}

function toggleLang() {
  lang.value = lang.value === "en" ? "zh" : "en";
  try {
    localStorage.setItem("noants-lang", lang.value);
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

const extraFilterCount = computed(() => {
  let n = 0;
  for (const v of Object.values(boolFilters)) {
    if (v) n += 1;
  }
  return n;
});

const activeFilterCount = computed(() => {
  let n =
    selectedFamilies.value.length +
    selectedClaudePolicies.value.length +
    extraFilterCount.value;
  if (searchQuery.value.trim()) n += 1;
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

function displayName(lic: LicenseEntry): string {
  return lic.name.includes(lic.version) ? lic.name : `${lic.name} ${lic.version}`;
}

function cardTraits(lic: LicenseEntry): string[] {
  const out: string[] = [];
  if (lic.terms.closedSourceCommercial === "yes") {
    out.push(lang.value === "en" ? "Closed commercial OK" : "可闭源商用");
  } else if (lic.terms.networkCopyleft) {
    out.push(lang.value === "en" ? "Network copyleft" : "网络强传染开源");
  }
  if (lic.terms.patentGrant === "yes") {
    out.push(lang.value === "en" ? "Patent grant" : "专利授权");
  }
  if (lic.terms.coversModelWeights) {
    out.push(lang.value === "en" ? "Model weights" : "含模型权重");
  }
  if (lic.anthropicScope.euTdmOptOut) {
    out.push("EU TDM 4(3)");
  }
  if (lic.terms.curePeriod30d) {
    out.push(lang.value === "en" ? "30d cure" : "30 天恢复");
  }
  if (lic.terms.includesAgentGuards) {
    out.push("CLAUDE.md");
  }
  return out;
}

function triSymbol(v: TriState): string {
  if (v === "yes") return "✓";
  if (v === "partial") return "~";
  return "–";
}

function triClass(v: TriState): string {
  if (v === "yes") return "cell-ok";
  if (v === "partial") return "cell-warn";
  return "cell-muted";
}

function boolSymbol(v: boolean): string {
  return v ? "✓" : "–";
}
</script>

<template>
  <div class="shell">
    <!-- Quiet Top Bar -->
    <header class="topbar">
      <div class="container topbar-inner">
        <div class="brand">
          <img src="/favicon.svg" alt="NoAnts" class="brand-icon" width="26" height="26" />
          <div class="brand-text">
            <span class="brand-name">NoAnts</span>
            <span class="brand-sep">/</span>
            <span class="brand-tagline">{{ t.tagline }}</span>
          </div>
        </div>

        <div class="topbar-actions">
          <button type="button" class="tool-btn" @click="toggleLang">
            <Globe :size="14" :stroke-width="1.7" />
            <span>{{ lang === "en" ? "中文" : "EN" }}</span>
          </button>
          <button
            type="button"
            class="tool-btn icon-only"
            :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
            @click="toggleTheme"
          >
            <Sun v-if="isDark" :size="14" :stroke-width="1.7" />
            <Moon v-else :size="14" :stroke-width="1.7" />
          </button>
          <a
            :href="`${SPONSOR_CONFIG.repoUrl}/pulls`"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-accent"
          >
            <GitPullRequest :size="14" :stroke-width="1.7" />
            <span>{{ t.submitPr }}</span>
          </a>
        </div>
      </div>
    </header>

    <main class="container main-content">
      <!-- Compact Filter Workbench -->
      <section class="workbench">
        <div class="wb-top">
          <div class="search-box">
            <Search :size="14" :stroke-width="1.7" class="search-icon" />
            <input
              v-model="searchQuery"
              type="search"
              class="search-input"
              :placeholder="t.searchPlaceholder"
            />
          </div>

          <div class="wb-right">
            <span class="match-count">
              <strong>{{ filteredLicenses.length }}</strong> / {{ LICENSES.length }}
              {{ t.licensesUnit }}
            </span>

            <button
              type="button"
              class="expander-btn"
              :class="{ active: showMoreFilters || extraFilterCount > 0 }"
              :aria-expanded="showMoreFilters"
              @click="showMoreFilters = !showMoreFilters"
            >
              <SlidersHorizontal :size="13" :stroke-width="1.7" />
              <span>{{ t.moreFilters }}</span>
              <span v-if="extraFilterCount > 0" class="count-dot">{{ extraFilterCount }}</span>
              <ChevronDown
                :size="13"
                :stroke-width="1.7"
                class="chev"
                :class="{ open: showMoreFilters }"
              />
            </button>

            <button
              v-if="activeFilterCount > 0"
              type="button"
              class="reset-link"
              @click="resetFilters"
            >
              <RotateCcw :size="12" :stroke-width="1.7" />
              <span>{{ t.resetFilters }}</span>
            </button>

            <div class="seg-control" role="tablist">
              <button
                type="button"
                class="seg-btn"
                :class="{ active: viewMode === 'cards' }"
                @click="viewMode = 'cards'"
              >
                <LayoutGrid :size="13" :stroke-width="1.7" />
                <span>{{ t.viewCards }}</span>
              </button>
              <button
                type="button"
                class="seg-btn"
                :class="{ active: viewMode === 'matrix' }"
                @click="viewMode = 'matrix'"
              >
                <Table2 :size="13" :stroke-width="1.7" />
                <span>{{ t.viewMatrix }}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Primary 2-row compact filters -->
        <div class="filter-rows">
          <div class="filter-row">
            <span class="filter-label">{{ t.filterBase }}</span>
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

          <div class="filter-row">
            <span class="filter-label">{{ t.filterAnthropic }}</span>
            <div class="pill-group">
              <button
                v-for="pol in ALL_CLAUDE_POLICIES"
                :key="pol"
                type="button"
                class="filter-pill"
                :class="{ active: selectedClaudePolicies.includes(pol) }"
                @click="toggleClaudePolicy(pol)"
              >
                {{
                  lang === "en"
                    ? CLAUDE_POLICY_LABELS[pol].shortEn
                    : CLAUDE_POLICY_LABELS[pol].shortZh
                }}
              </button>
            </div>
          </div>
        </div>

        <!-- Progressive disclosure expander for granular checkboxes (0fr -> 1fr) -->
        <div class="expander-grid" :class="{ open: showMoreFilters }">
          <div class="expander-inner">
            <div class="filter-well">
              <span class="filter-label">{{ t.filterTerms }}</span>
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
                  @click="
                    boolFilters.nonContentTelemetryCarveout =
                      !boolFilters.nonContentTelemetryCarveout
                  "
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
        </div>
      </section>

      <!-- Empty State -->
      <section v-if="filteredLicenses.length === 0" class="empty-card">
        <h3>{{ t.noMatchesTitle }}</h3>
        <p>{{ t.noMatchesDesc }}</p>
        <button type="button" class="tool-btn" @click="resetFilters">
          <RotateCcw :size="13" :stroke-width="1.7" />
          <span>{{ t.resetFilters }}</span>
        </button>
      </section>

      <!-- Clean, Quiet Cards View -->
      <section v-else-if="viewMode === 'cards'" class="card-grid">
        <article v-for="lic in filteredLicenses" :key="lic.id" class="lic-card">
          <div class="lic-head">
            <div class="lic-title-wrap">
              <h2 class="lic-name">{{ displayName(lic) }}</h2>
              <div class="lic-sub">
                <span>{{ lic.baseLabel[lang] }}</span>
                <span class="dot">·</span>
                <code class="spdx-inline">{{ lic.spdxRef }}</code>
                <span class="dot">·</span>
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

          <p class="lic-summary">{{ lic.summary[lang] }}</p>

          <p class="policy-note-line">
            <span class="policy-prefix">{{ t.filterAnthropic }}:</span>
            {{ lic.anthropicScope.thirdPartyClaudeNote[lang] }}
          </p>

          <div class="trait-line">
            <span v-for="tr in cardTraits(lic)" :key="tr" class="trait-item">{{ tr }}</span>
            <span v-if="!lic.terms.trademarkClean" class="trait-item trait-warn">
              {{ lang === "en" ? "Keeps upstream brand" : "含原品牌名" }}
            </span>
          </div>

          <div class="lic-actions">
            <button type="button" class="inspect-btn" @click="selectedLicense = lic">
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

      <!-- Quiet Comparison Matrix -->
      <section v-else class="matrix-card">
        <div class="matrix-scroll">
          <table class="matrix-table">
            <thead>
              <tr>
                <th class="sticky-col">{{ t.colLicense }}</th>
                <th>{{ t.colBase }}</th>
                <th>{{ t.colClaude3p }}</th>
                <th class="c">{{ t.colNonClaudeCC }}</th>
                <th class="c">{{ t.colTelemetry }}</th>
                <th class="c">{{ t.colClosed }}</th>
                <th class="c">{{ t.colPatent }}</th>
                <th class="c">{{ t.colWeights }}</th>
                <th class="c">{{ t.colEuTdm }}</th>
                <th class="c">{{ t.colCure }}</th>
                <th class="c">{{ t.colTrademark }}</th>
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
                <td class="m-muted">{{ lic.baseLabel[lang] }}</td>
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
                <td class="c" :class="triClass(lic.anthropicScope.nonClaudeInClaudeCode)">
                  {{ triSymbol(lic.anthropicScope.nonClaudeInClaudeCode) }}
                </td>
                <td class="c" :class="triClass(lic.anthropicScope.nonContentTelemetryCarveout)">
                  {{ triSymbol(lic.anthropicScope.nonContentTelemetryCarveout) }}
                </td>
                <td class="c" :class="triClass(lic.terms.closedSourceCommercial)">
                  {{ triSymbol(lic.terms.closedSourceCommercial) }}
                </td>
                <td class="c" :class="triClass(lic.terms.patentGrant)">
                  {{ triSymbol(lic.terms.patentGrant) }}
                </td>
                <td class="c" :class="lic.terms.coversModelWeights ? 'cell-ok' : 'cell-muted'">
                  {{ boolSymbol(lic.terms.coversModelWeights) }}
                </td>
                <td class="c" :class="lic.anthropicScope.euTdmOptOut ? 'cell-ok' : 'cell-muted'">
                  {{ boolSymbol(lic.anthropicScope.euTdmOptOut) }}
                </td>
                <td class="c" :class="lic.terms.curePeriod30d ? 'cell-ok' : 'cell-muted'">
                  {{ boolSymbol(lic.terms.curePeriod30d) }}
                </td>
                <td class="c" :class="lic.terms.trademarkClean ? 'cell-ok' : 'cell-warn'">
                  {{ boolSymbol(lic.terms.trademarkClean) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Quiet Domain & Hosting Sponsor Strip (renders automatically when links are configured) -->
      <section v-if="SPONSOR_CONFIG.links.length > 0" class="sponsor-strip">
        <div class="sponsor-left">
          <div class="sponsor-head">
            <HeartHandshake :size="15" :stroke-width="1.7" class="sponsor-icon" />
            <span class="sponsor-title">{{ t.sponsorTitle }}</span>
            <span class="sponsor-meta">{{ t.sponsorBadge }}</span>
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
              <ExternalLink :size="12" :stroke-width="1.7" />
            </a>
          </template>
          <a
            v-else
            :href="SPONSOR_CONFIG.repoUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="tool-btn"
          >
            <span>{{ t.sponsorSoon }}</span>
            <ExternalLink :size="12" :stroke-width="1.7" />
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
            github.com/sakura-madoromi/noants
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
  width: min(1160px, calc(100% - 32px));
  margin: 0 auto;
}

/* Quiet Top Bar */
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
  padding: 11px 0;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.brand-icon {
  flex-shrink: 0;
  border-radius: 6px;
}

.brand-text {
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex-wrap: wrap;
  min-width: 0;
}

.brand-name {
  font-size: 15.5px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.brand-sep {
  color: var(--border-strong);
  font-size: 13px;
}

.brand-tagline {
  font-size: 12.5px;
  color: var(--text-muted);
}

.topbar-actions {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-shrink: 0;
}

.tool-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding: 0 10px;
  border-radius: 7px;
  background: var(--bg-card);
  border: 1px solid var(--border-card);
  border-top-color: var(--border-card-top);
  border-bottom-color: var(--border-card-bottom);
  cursor: pointer;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--text-primary);
  text-decoration: none;
  transition: background 120ms ease, border-color 120ms ease;
}

.tool-btn.icon-only {
  width: 30px;
  padding: 0;
  justify-content: center;
}

.tool-btn:hover {
  background: var(--bg-card-hover);
  border-color: var(--border-strong);
  text-decoration: none;
}

.btn-accent {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 11px;
  border-radius: 7px;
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
  padding: 22px 0 36px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Compact Workbench */
.workbench {
  background: var(--bg-card);
  border: 1px solid var(--border-card);
  border-top-color: var(--border-card-top);
  border-bottom-color: var(--border-card-bottom);
  border-radius: 12px;
  padding: 14px 16px;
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
  flex: 1 1 280px;
  max-width: 420px;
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
  height: 34px;
  padding: 0 12px 0 32px;
  border-radius: 8px;
  background: var(--bg-well);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  font-size: 13px;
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
  color: var(--text-muted);
}

.match-count strong {
  color: var(--text-primary);
}

.expander-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding: 0 10px;
  border-radius: 7px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-well);
  color: var(--text-secondary);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 120ms ease, color 120ms ease;
}

.expander-btn:hover,
.expander-btn.active {
  border-color: var(--accent-border);
  color: var(--text-primary);
}

.count-dot {
  font-size: 11px;
  font-weight: 700;
  color: var(--accent-text);
  background: var(--accent-soft);
  padding: 0 5px;
  border-radius: 999px;
}

.chev {
  transition: transform 180ms var(--ease-decel);
}

.chev.open {
  transform: rotate(180deg);
}

.reset-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: none;
  background: transparent;
  color: var(--text-muted);
  font-size: 12px;
  cursor: pointer;
  padding: 4px 6px;
}

.reset-link:hover {
  color: var(--text-primary);
}

.seg-control {
  display: inline-flex;
  padding: 2px;
  border-radius: 8px;
  background: var(--bg-well);
  border: 1px solid var(--border-subtle);
}

.seg-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 26px;
  padding: 0 10px;
  border-radius: 6px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background 140ms var(--ease-decel), color 140ms ease;
}

.seg-btn.active {
  background: var(--bg-card);
  color: var(--text-primary);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
}

.filter-rows {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 10px;
  border-top: 1px solid var(--border-subtle);
}

.filter-row {
  display: grid;
  grid-template-columns: 124px minmax(0, 1fr);
  gap: 10px;
  align-items: center;
}

.filter-label {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-muted);
}

.pill-group {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.filter-pill {
  border: 1px solid transparent;
  background: var(--bg-well);
  color: var(--text-secondary);
  padding: 4px 10px;
  border-radius: 7px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background 120ms ease, color 120ms ease, border-color 120ms ease;
}

.filter-pill:hover {
  color: var(--text-primary);
  border-color: var(--border-card);
}

.filter-pill.active {
  background: var(--accent-soft);
  border-color: var(--accent-border);
  color: var(--accent-text);
  font-weight: 600;
}

/* Fluent 2 Grid 0fr -> 1fr Expander */
.expander-grid {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 200ms var(--ease-decel);
}

.expander-grid.open {
  grid-template-rows: 1fr;
}

.expander-inner {
  overflow: hidden;
}

.filter-well {
  margin-top: 2px;
  background: var(--bg-well);
  border: 1px solid var(--border-subtle);
  border-radius: 9px;
  padding: 11px 12px;
  display: grid;
  grid-template-columns: 112px minmax(0, 1fr);
  gap: 10px;
  align-items: start;
}

.filter-well .filter-pill {
  background: var(--bg-card);
  border-color: var(--border-subtle);
}

.filter-well .filter-pill.active {
  background: var(--accent-soft);
  border-color: var(--accent-border);
}

/* Quiet Cards */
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
  border-radius: 12px;
  padding: 18px 20px 16px;
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  gap: 11px;
  transition: border-color 150ms var(--ease-decel);
}

.lic-card:hover {
  border-color: var(--border-strong);
}

.lic-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.lic-title-wrap {
  min-width: 0;
}

.lic-name {
  margin: 0;
  font-size: 15.5px;
  font-weight: 700;
  line-height: 1.3;
  color: var(--text-primary);
}

.lic-sub {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
  font-size: 12px;
  color: var(--text-muted);
  flex-wrap: wrap;
}

.dot {
  opacity: 0.5;
}

.spdx-inline {
  font-size: 11.5px;
  color: var(--text-secondary);
}

/* Single semantic anchor per card */
.status-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  white-space: nowrap;
  flex-shrink: 0;
  border: 1px solid transparent;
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
  line-height: 1.55;
}

.policy-note-line {
  margin: 0;
  padding-left: 10px;
  border-left: 2px solid var(--border-strong);
  font-size: 12.5px;
  color: var(--text-secondary);
  line-height: 1.5;
}

.policy-prefix {
  font-weight: 600;
  color: var(--text-primary);
  margin-right: 4px;
}

/* Neutral quiet trait tags (positive traits only, zero red-cross spam) */
.trait-line {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.trait-item {
  font-size: 11.5px;
  color: var(--text-muted);
  background: var(--bg-well);
  padding: 2px 8px;
  border-radius: 5px;
}

.trait-warn {
  color: var(--warn-text);
  background: var(--warn-bg);
}

.lic-actions {
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.inspect-btn {
  border: none;
  background: transparent;
  padding: 0;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--accent-text);
  cursor: pointer;
}

.inspect-btn:hover {
  text-decoration: underline;
}

.lic-links {
  display: flex;
  align-items: center;
  gap: 14px;
}

.link-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--text-muted);
}

.link-btn:hover {
  color: var(--text-primary);
}

/* Quiet Comparison Matrix */
.matrix-card {
  background: var(--bg-card);
  border: 1px solid var(--border-card);
  border-top-color: var(--border-card-top);
  border-bottom-color: var(--border-card-bottom);
  border-radius: 12px;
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
  padding: 11px 12px;
  text-align: left;
  border-bottom: 1px solid var(--border-subtle);
  white-space: nowrap;
}

.matrix-table th.c,
.matrix-table td.c {
  text-align: center;
}

.matrix-table th {
  background: var(--bg-well);
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-muted);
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

.m-muted {
  color: var(--text-secondary);
}

.cell-ok {
  color: var(--ok-text);
  font-weight: 700;
  font-size: 13.5px;
}

.cell-warn {
  color: var(--warn-text);
  font-weight: 700;
  font-size: 14px;
}

.cell-muted {
  color: var(--text-muted);
  opacity: 0.45;
}

/* Empty State */
.empty-card {
  background: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 12px;
  padding: 40px 20px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.empty-card h3 {
  margin: 0;
  font-size: 15.5px;
}

.empty-card p {
  margin: 0 0 8px;
  color: var(--text-secondary);
  font-size: 13px;
}

/* Quiet Sponsor Strip */
.sponsor-strip {
  background: var(--bg-well);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  padding: 14px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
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
  margin-bottom: 3px;
}

.sponsor-icon {
  color: var(--accent-text);
}

.sponsor-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.sponsor-meta {
  font-size: 11.5px;
  color: var(--text-muted);
}

.sponsor-body {
  margin: 0;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.sponsor-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

/* Footer */
.footer {
  border-top: 1px solid var(--border-subtle);
  padding: 16px 0 26px;
}

.footer-inner {
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 12px;
  color: var(--text-muted);
}

.footer-note,
.footer-pr {
  margin: 0;
}

@media (max-width: 920px) {
  .card-grid {
    grid-template-columns: 1fr;
  }
  .filter-row,
  .filter-well {
    grid-template-columns: 1fr;
    gap: 6px;
  }
}

@media (max-width: 640px) {
  .topbar-inner {
    flex-direction: column;
    align-items: flex-start;
  }
  .brand-sep,
  .brand-tagline {
    display: none;
  }
}
</style>
