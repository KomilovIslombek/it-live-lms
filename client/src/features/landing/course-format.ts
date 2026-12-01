import type { LandingText } from "./landing-text";

const chipColors = [
  "#22c55e",
  "#ec4899",
  "#ef4444",
  "#f59e0b",
  "#8b5cf6",
  "#0ea5e9",
];

export function chipColor(categoryId: number) {
  return chipColors[categoryId % chipColors.length];
}

export function formatSum(price: string, text: LandingText) {
  const value = Number(price);
  if (!value) return text.free;
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}
