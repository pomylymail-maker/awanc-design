export type Device = "mobile" | "tablet" | "desktop";

export const OUTPUT_TYPES = [
  { id: "app", label: "App Design", device: "mobile" },
  { id: "website", label: "Website Design", device: "desktop" },
  { id: "buttons", label: "Buttons", device: "desktop" },
  { id: "animations", label: "Animations", device: "desktop" },
  { id: "components", label: "UI Components", device: "desktop" },
  { id: "mobile", label: "Mobile Layout", device: "mobile" },
  { id: "desktop", label: "Desktop Layout", device: "desktop" },
  { id: "tablet", label: "Tablet Layout", device: "tablet" },
  { id: "dashboard", label: "Dashboard", device: "desktop" },
  { id: "landing", label: "Landing Page", device: "desktop" },
  { id: "ecommerce", label: "E-commerce Store", device: "desktop" },
  { id: "saas", label: "SaaS Interface", device: "desktop" },
  { id: "portfolio", label: "Portfolio", device: "desktop" },
  { id: "webapp", label: "Web Application", device: "desktop" },
  { id: "admin", label: "Admin Panel", device: "desktop" },
] as const satisfies readonly { id: string; label: string; device: Device }[];

export const QUICK_OUTPUT_TYPES = ["website", "app", "buttons", "animations", "mobile", "dashboard", "landing"] as const;

export type OutputTypeId = (typeof OUTPUT_TYPES)[number]["id"];

export function outputType(id: string) {
  return OUTPUT_TYPES.find((o) => o.id === id) ?? OUTPUT_TYPES[1];
}

export const DEVICE_SIZES: Record<Device, { w: number; h: number; label: string }> = {
  mobile: { w: 390, h: 844, label: "Mobile" },
  tablet: { w: 820, h: 1180, label: "Tablet" },
  desktop: { w: 1440, h: 900, label: "Desktop" },
};

export type GenSettings = {
  theme: "auto" | "light" | "dark";
  personality: "auto" | "minimal" | "editorial" | "luxury" | "playful" | "corporate" | "experimental";
  density: "balanced" | "spacious" | "compact";
  colors: string;
  brand: string;
};

export const DEFAULT_SETTINGS: GenSettings = {
  theme: "auto",
  personality: "auto",
  density: "balanced",
  colors: "",
  brand: "",
};

export const STAGES = [
  "Preparing layout",
  "Developing visual direction",
  "Designing components",
  "Building interface",
  "Finalizing preview",
] as const;

/** Rules for guessing the design format from the prompt when no format pill is chosen. Order matters: focused elements beat full interfaces. */
const INFER_RULES: [OutputTypeId, RegExp][] = [
  ["buttons", /\b(buttons?|cta|call[- ]to[- ]action)\b/i],
  ["animations", /\b(animat\w*|micro[- ]?interactions?|motion|transitions?|loader|spinner|loading effect)\b/i],
  ["components", /\b(components?|cards?|modals?|dialogs?|dropdowns?|navbar|menus?|forms?|inputs?|toggles?|switch(es)?|tabs|tooltips?|badges?|toasts?|pricing table)\b/i],
  ["admin", /\badmin\b/i],
  ["dashboard", /\bdashboards?\b/i],
  ["ecommerce", /\b(e-?commerce|store|storefront|shop)\b/i],
  ["landing", /\blanding\b/i],
  ["portfolio", /\bportfolio\b/i],
  ["saas", /\bsaas\b/i],
  ["tablet", /\b(tablet|ipad)\b/i],
  ["app", /\b(app|mobile|ios|android|iphone)\b/i],
  ["webapp", /\bweb ?app(lication)?\b/i],
];

/** Picks one format from the prompt wording; falls back to a website. */
export function inferOutputTypes(prompt: string): OutputTypeId[] {
  // "web app" should win over plain "app"
  if (/\bweb ?app(lication)?\b/i.test(prompt)) return ["webapp"];
  for (const [id, re] of INFER_RULES) if (re.test(prompt)) return [id];
  return ["website"];
}
