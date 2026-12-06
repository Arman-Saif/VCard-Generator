export const DEFAULT_CARD_SIZE = Object.freeze({
  widthMm: 88.9,
  heightMm: 50.8,
  unit: "mm",
});

export const CARD_SIZE_UNITS = [
  { value: "mm", label: "Millimetres (mm)" },
  { value: "cm", label: "Centimetres (cm)" },
  { value: "in", label: "Inches (in)" },
  { value: "px", label: "Pixels (px)" },
];

const UNIT_TO_MM = {
  mm: 1,
  cm: 10,
  in: 25.4,
  px: 25.4 / 96,
};

export function clampDimension(valueMm) {
  return Math.min(1000, Math.max(20, valueMm));
}

export function normaliseCardSize(size = {}) {
  const widthMm = Number(size.widthMm);
  const heightMm = Number(size.heightMm);

  return {
    widthMm: clampDimension(
      Number.isFinite(widthMm) ? widthMm : DEFAULT_CARD_SIZE.widthMm,
    ),
    heightMm: clampDimension(
      Number.isFinite(heightMm) ? heightMm : DEFAULT_CARD_SIZE.heightMm,
    ),
    unit: UNIT_TO_MM[size.unit] ? size.unit : DEFAULT_CARD_SIZE.unit,
  };
}

export function fromMillimetres(valueMm, unit = "mm") {
  return valueMm / (UNIT_TO_MM[unit] || 1);
}

export function toMillimetres(value, unit = "mm") {
  return value * (UNIT_TO_MM[unit] || 1);
}

export function getCardAspectRatio(size) {
  const safeSize = normaliseCardSize(size);
  return safeSize.widthMm / safeSize.heightMm;
}

export function getCardPreviewWidth(size) {
  const safeSize = normaliseCardSize(size);
  return (safeSize.widthMm / DEFAULT_CARD_SIZE.widthMm) * 700;
}

export function formatCardDimension(value, unit) {
  const precision = unit === "px" ? 0 : unit === "in" ? 3 : 2;
  return Number(value).toFixed(precision).replace(/\.?0+$/, "");
}

export function getCardSizeLabel(size) {
  const safeSize = normaliseCardSize(size);
  const width = fromMillimetres(safeSize.widthMm, safeSize.unit);
  const height = fromMillimetres(safeSize.heightMm, safeSize.unit);

  return `${formatCardDimension(width, safeSize.unit)} × ${formatCardDimension(height, safeSize.unit)} ${safeSize.unit}`;
}
