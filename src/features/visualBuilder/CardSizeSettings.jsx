import { useCallback, useEffect, useRef, useState } from "react";
import {
  IconButton,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { ChevronDown, ChevronUp } from "lucide-react";

import {
  CARD_SIZE_UNITS,
  clampDimension,
  fromMillimetres,
  normaliseCardSize,
  toMillimetres,
} from "../templates/cardSize";

function getUnitConfig(unit) {
  if (unit === "cm") return { step: 0.1, precision: 2 };
  if (unit === "in") return { step: 0.05, precision: 3 };
  if (unit === "px") return { step: 1, precision: 0 };
  return { step: 1, precision: 2 };
}

function formatValue(value, precision) {
  return String(Number(value.toFixed(precision)));
}

function DimensionControl({ label, valueMm, unit, onChange }) {
  const { step, precision } = getUnitConfig(unit);
  const value = fromMillimetres(valueMm, unit);
  const min = fromMillimetres(20, unit);
  const max = fromMillimetres(1000, unit);

  const [draft, setDraft] = useState(formatValue(value, precision));
  const currentMmRef = useRef(valueMm);
  const holdTimeoutRef = useRef(null);
  const holdIntervalRef = useRef(null);
  const applyStepRef = useRef(null);

  useEffect(() => {
    currentMmRef.current = valueMm;
    setDraft(formatValue(fromMillimetres(valueMm, unit), precision));
  }, [valueMm, unit, precision]);

  const stopHold = useCallback(() => {
    if (holdTimeoutRef.current) {
      window.clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
    if (holdIntervalRef.current) {
      window.clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    window.addEventListener("pointerup", stopHold);
    window.addEventListener("pointercancel", stopHold);
    window.addEventListener("blur", stopHold);

    return () => {
      stopHold();
      window.removeEventListener("pointerup", stopHold);
      window.removeEventListener("pointercancel", stopHold);
      window.removeEventListener("blur", stopHold);
    };
  }, [stopHold]);

  const applyStep = (direction) => {
    const currentValue = fromMillimetres(currentMmRef.current, unit);
    const nextValue = Math.min(max, Math.max(min, currentValue + direction * step));
    const rounded = Number(nextValue.toFixed(precision));
    const nextMm = clampDimension(toMillimetres(rounded, unit));

    if (Math.abs(nextMm - currentMmRef.current) < 0.000001) return;

    currentMmRef.current = nextMm;
    setDraft(formatValue(fromMillimetres(nextMm, unit), precision));
    onChange(nextMm);
  };

  applyStepRef.current = applyStep;

  const startHold = (event, direction) => {
    if (event.button !== undefined && event.button !== 0) return;
    event.preventDefault();
    stopHold();
    applyStepRef.current?.(direction);

    holdTimeoutRef.current = window.setTimeout(() => {
      holdIntervalRef.current = window.setInterval(() => {
        applyStepRef.current?.(direction);
      }, 65);
    }, 320);
  };

  const handleInputChange = (event) => {
    const raw = event.target.value;
    setDraft(raw);

    // Empty input and a decimal point are valid intermediate drafts.
    if (raw.trim() === "" || raw === ".") return;

    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return;

    const nextMm = toMillimetres(parsed, unit);
    if (nextMm < 20 || nextMm > 1000) return;

    currentMmRef.current = clampDimension(nextMm);
    onChange(currentMmRef.current);
  };

  const commit = () => {
    if (draft.trim() === "" || draft === ".") {
      const restored = formatValue(
        fromMillimetres(currentMmRef.current, unit),
        precision,
      );
      setDraft(restored);
      return;
    }

    const parsed = Number(draft);
    if (!Number.isFinite(parsed)) return;

    const bounded = Math.min(max, Math.max(min, parsed));
    const nextMm = clampDimension(toMillimetres(bounded, unit));
    currentMmRef.current = nextMm;
    onChange(nextMm);
    setDraft(formatValue(fromMillimetres(nextMm, unit), precision));
  };

  const renderStepper = (direction) => {
    const increase = direction > 0;
    const disabled = increase ? value >= max : value <= min;
    const Icon = increase ? ChevronUp : ChevronDown;

    return (
      <IconButton
        key={direction}
        size="small"
        disabled={disabled}
        aria-label={`${increase ? "Increase" : "Decrease"} card ${label.toLowerCase()}`}
        title={`${increase ? "Increase" : "Decrease"} card ${label.toLowerCase()}`}
        onPointerDown={(event) => startHold(event, direction)}
        onPointerLeave={stopHold}
        onClick={(event) => {
          // Pointer activation is handled immediately by pointer-down.
          // This branch supports keyboard activation.
          if (event.detail === 0) applyStep(direction);
        }}
        sx={{ width: 30, height: 23, borderRadius: 1, touchAction: "none" }}
      >
        <Icon size={16} />
      </IconButton>
    );
  };

  return (
    <div className="min-w-0 space-y-1.5">
      <Typography component="label" variant="caption" fontWeight={600}>
        Card {label} ({unit})
      </Typography>

      <div className="flex items-center gap-1.5">
        <TextField
          fullWidth
          className="card-dimension-field"
          size="small"
          margin="none"
          type="text"
          value={draft}
          onChange={handleInputChange}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
          slotProps={{
            htmlInput: {
              inputMode: "decimal",
              "aria-label": `Card ${label} in ${unit}`,
            },
          }}
        />

        <div className="flex shrink-0 flex-col">
          {renderStepper(1)}
          {renderStepper(-1)}
        </div>
      </div>
    </div>
  );
}

export default function CardSizeSettings({ cardSize, onChange }) {
  const size = normaliseCardSize(cardSize);

  const updateDimension = (key, valueMm) => {
    onChange({ ...size, [key]: valueMm });
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-4 space-y-1">
        <Typography variant="subtitle2" fontWeight={700}>
          Card Dimensions
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Type a value or hold a chevron to resize the card. These controls do not change element sizes directly.
        </Typography>
      </div>

      <div className="space-y-4">
        <TextField
          select
          fullWidth
          size="small"
          label="Measurement unit"
          value={size.unit}
          onChange={(event) =>
            onChange({ ...size, unit: event.target.value })
          }
        >
          {CARD_SIZE_UNITS.map((unit) => (
            <MenuItem key={unit.value} value={unit.value}>
              {unit.label}
            </MenuItem>
          ))}
        </TextField>

        <div className="grid grid-cols-2 gap-3">
          <DimensionControl
            label="Width"
            valueMm={size.widthMm}
            unit={size.unit}
            onChange={(value) => updateDimension("widthMm", value)}
          />
          <DimensionControl
            label="Height"
            valueMm={size.heightMm}
            unit={size.unit}
            onChange={(value) => updateDimension("heightMm", value)}
          />
        </div>

        <Typography variant="caption" color="text.secondary">
          Minimum: 20 mm. Maximum: 1000 mm. Preview and editor update while resizing.
        </Typography>
      </div>
    </section>
  );
}
