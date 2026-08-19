export const CHART_COLORS = {
  primary: "#2d6a4f",
  primaryLight: "#52b788",
  accent: "#c9a227",
  accentDark: "#a68520",
  info: "#5b8db8",
  infoLight: "#7ba8c7",
  success: "#3d8b5e",
  warning: "#d4943a",
  danger: "#c45c5c",
  gray: "#94a3b8",
} as const;

export const CHART_PALETTE = [
  CHART_COLORS.primary,
  CHART_COLORS.primaryLight,
  CHART_COLORS.accent,
  CHART_COLORS.info,
  CHART_COLORS.danger,
  CHART_COLORS.warning,
] as const;
