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
