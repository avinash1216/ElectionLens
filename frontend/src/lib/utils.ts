import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Party colors for charts
export const PARTY_COLORS: Record<string, string> = {
  BJP: "#FF9933",
  INC: "#00BFFF",
  TMC: "#00FF00",
  AITC: "#00FF00",
  DMK: "#FF0000",
  "YSR Congress": "#0078D7",
  SP: "#FF0000",
  BSP: "#0000FF",
  BJD: "#006400",
  SHS: "#FF6600",
  NCP: "#004080",
  TDP: "#FFFF00",
  "JD(U)": "#008000",
  AAP: "#0066FF",
  "CPI(M)": "#FF0000",
  TRS: "#FF69B4",
  AIADMK: "#00FF00",
  RJD: "#00FF00",
  JMM: "#006400",
  IND: "#808080",
};

export function getPartyColor(party: string): string {
  return PARTY_COLORS[party] || "#6b7280";
}

export function formatNumber(num: number): string {
  if (num >= 10000000) return (num / 10000000).toFixed(1) + " Cr";
  if (num >= 100000) return (num / 100000).toFixed(1) + " L";
  if (num >= 1000) return (num / 1000).toFixed(1) + "K";
  return num.toString();
}

export function formatPercentage(num: number): string {
  return num.toFixed(1) + "%";
}
