export interface SponsorLink {
  id: string;
  label: { en: string; zh: string };
  url: string;
}

/**
 * Configure real sponsorship links here once ready (e.g. Afdian / Ko-fi).
 * Do NOT publish unregistered target domain names here before purchasing them.
 */
export const SPONSOR_CONFIG: {
  currentHost: string;
  links: SponsorLink[];
  repoUrl: string;
} = {
  currentHost: "antfree.madoromi.dev",
  repoUrl: "https://github.com/sakura-madoromi/antfree",
  links: [
    // Example once you open Afdian or Ko-fi:
    // { id: "afdian", label: { en: "Sponsor on Afdian", zh: "爱发电赞助" }, url: "https://afdian.com/a/..." },
    // { id: "kofi", label: { en: "Support on Ko-fi", zh: "Ko-fi 赞助" }, url: "https://ko-fi.com/..." },
  ],
};
