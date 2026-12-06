import { useEffect, useState } from "react";
import { Button, MenuItem, TextField, Typography } from "@mui/material";
import { Trash2 } from "lucide-react";

import CardSizeSettings from "./CardSizeSettings";

function SettingSection({ title, description, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-4 space-y-1">
        <Typography variant="subtitle2" fontWeight={700}>
          {title}
        </Typography>
        {description && (
          <Typography variant="caption" color="text.secondary">
            {description}
          </Typography>
        )}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function NumberControl({
  label,
  value,
  min = 0,
  max = 100,
  unit = "px",
  onChange,
}) {
  const [draft, setDraft] = useState(String(value ?? 0));

  useEffect(() => {
    setDraft(String(value ?? 0));
  }, [value]);

  const commit = () => {
    if (draft.trim() === "") {
      setDraft(String(value ?? 0));
      return;
    }

    const number = Number(draft);
    if (!Number.isFinite(number)) {
      setDraft(String(value ?? 0));
      return;
    }

    const next = Math.min(max, Math.max(min, number));
    setDraft(String(next));
    onChange(next);
  };

  return (
    <div className="min-w-0 space-y-1.5">
      <TextField
        fullWidth
        size="small"
        margin="none"
        type="text"
        label={label}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
        slotProps={{ htmlInput: { inputMode: "decimal" } }}
      />
      <p className="text-right text-[10px] text-slate-400">{unit}</p>
    </div>
  );
}

function ColorControl({ label, value, onChange }) {
  const color = /^#[0-9A-Fa-f]{6}$/.test(value || "")
    ? value
    : "#FFFFFF";

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
        {label}
      </label>
      <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-2 dark:border-slate-700">
        <input
          type="color"
          value={color}
          onChange={(event) => onChange(event.target.value)}
          className="h-9 w-12 cursor-pointer rounded border-0 bg-transparent"
        />
        <span className="text-xs text-slate-500">
          {value || "Default"}
        </span>
      </div>
    </div>
  );
}

export default function PropertiesPanel({
  element,
  template,
  field,
  onUpdate,
  onMove,
  onRemove,
  onTemplateUpdate,
}) {
  const update = (key, value) => onUpdate?.({ [key]: value });
  const isDecorativeText = ["box", "container", "paragraph"].includes(
    element?.kind,
  );

  return (
    <aside className="space-y-5">
      <div className="space-y-1">
        <Typography variant="subtitle1" fontWeight={700}>
          {element ? "Element Properties" : "Card Properties"}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {element?.kind === "field"
            ? field?.label || "Contact Field"
            : element?.kind === "qr"
              ? "QR Code"
              : element?.kind || "Customize the complete card."}
        </Typography>
      </div>

      {/* Colours always appear before layout and spacing controls. */}
      <SettingSection
        title="Colours"
        description={
          element
            ? "Change the selected element's colours."
            : "Set the card's default colours."
        }
      >
        {element ? (
          <>
            <ColorControl
              label="Background Color"
              value={element.backgroundColor}
              onChange={(value) => update("backgroundColor", value)}
            />
            <ColorControl
              label="Text Color"
              value={element.textColor}
              onChange={(value) => update("textColor", value)}
            />
            {element.borderEnabled && (
              <ColorControl
                label="Border Color"
                value={element.borderColor}
                onChange={(value) => update("borderColor", value)}
              />
            )}
            <Button
              fullWidth
              size="small"
              variant="outlined"
              color="inherit"
              onClick={() => update("backgroundColor", "transparent")}
            >
              Clear Element Background
            </Button>
          </>
        ) : (
          <>
            <ColorControl
              label="Card Background"
              value={template.backgroundColor}
              onChange={(value) =>
                onTemplateUpdate({ backgroundColor: value })
              }
            />
            <ColorControl
              label="Default Text Color"
              value={template.textColor}
              onChange={(value) =>
                onTemplateUpdate({ textColor: value })
              }
            />
          </>
        )}
      </SettingSection>

      {!element && (
        <CardSizeSettings
          cardSize={template.cardSize}
          onChange={(cardSize) => onTemplateUpdate({ cardSize })}
        />
      )}

      {!element ? (
        <div className="rounded-xl bg-slate-100 p-4 dark:bg-slate-800">
          <Typography variant="caption" color="text.secondary">
            Select an element on your card to customize its layout,
            position, spacing, typography, and border. Contact information
            remains managed by the Field Engine.
          </Typography>
        </div>
      ) : (
        <>
          {element.kind === "field" && (
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 dark:border-blue-900 dark:bg-blue-950">
              <Typography
                variant="caption"
                className="leading-relaxed text-blue-800 dark:text-blue-200"
              >
                This is a registered contact field. Its actual name and value
                are managed through the Field Engine. Changes here only affect
                its visual design.
              </Typography>
              {field && (
                <Typography variant="body2" className="mt-2 break-words font-medium">
                  {field.value || "No value entered"}
                </Typography>
              )}
            </div>
          )}

          <SettingSection
            title="Layout"
            description="Control the selected element's width and alignment."
          >
            <TextField
              select
              fullWidth
              size="small"
              margin="none"
              label="Element Width"
              value={String(element.width || 12)}
              onChange={(event) => update("width", Number(event.target.value))}
            >
              <MenuItem value="12">Full width</MenuItem>
              <MenuItem value="9">Three-quarter width</MenuItem>
              <MenuItem value="8">Two-thirds width</MenuItem>
              <MenuItem value="6">Half width</MenuItem>
              <MenuItem value="4">One-third width</MenuItem>
              <MenuItem value="3">One-quarter width</MenuItem>
            </TextField>

            <TextField
              select
              fullWidth
              size="small"
              margin="none"
              label="Horizontal Alignment"
              value={element.align || "left"}
              onChange={(event) => update("align", event.target.value)}
            >
              <MenuItem value="left">Left</MenuItem>
              <MenuItem value="center">Center</MenuItem>
              <MenuItem value="right">Right</MenuItem>
            </TextField>
          </SettingSection>

          <SettingSection
            title="Position"
            description="Fine-tune the element's position on the card."
          >
            <NumberControl
              label="Move Left / Right"
              value={element.offsetX}
              min={-300}
              max={300}
              onChange={(value) => update("offsetX", value)}
            />
            <NumberControl
              label="Move Up / Down"
              value={element.offsetY}
              min={-300}
              max={300}
              onChange={(value) => update("offsetY", value)}
            />
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Button fullWidth size="small" variant="outlined" onClick={() => onMove?.(-1)}>
                Move Up
              </Button>
              <Button fullWidth size="small" variant="outlined" onClick={() => onMove?.(1)}>
                Move Down
              </Button>
            </div>
          </SettingSection>

          <SettingSection
            title="Spacing"
            description="Adjust space inside and above the element."
          >
            <NumberControl
              label="Padding"
              value={element.padding}
              min={0}
              max={100}
              onChange={(value) => update("padding", value)}
            />
            <NumberControl
              label="Margin Above"
              value={element.marginTop}
              min={0}
              max={200}
              onChange={(value) => update("marginTop", value)}
            />
          </SettingSection>

          {isDecorativeText && (
            <SettingSection
              title="Content & Typography"
              description="Customize decorative text elements."
            >
              <TextField
                fullWidth
                multiline
                minRows={3}
                size="small"
                margin="none"
                label="Text Content"
                value={element.content || ""}
                onChange={(event) => update("content", event.target.value)}
              />
              <NumberControl
                label="Font Size"
                value={element.fontSize || 12}
                min={6}
                max={96}
                onChange={(value) => update("fontSize", value)}
              />
            </SettingSection>
          )}

          {element.kind === "spacer" && (
            <SettingSection
              title="Spacer Settings"
              description="Set the height of the empty space."
            >
              <NumberControl
                label="Spacer Height"
                value={element.height || 24}
                min={4}
                max={500}
                onChange={(value) => update("height", value)}
              />
            </SettingSection>
          )}

          <SettingSection
            title="Border"
            description="Add and style a border around the selected element."
          >
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <span className="text-sm font-medium">Enable Border</span>
              <input
                type="checkbox"
                checked={Boolean(element.borderEnabled)}
                onChange={(event) => update("borderEnabled", event.target.checked)}
                className="h-4 w-4 accent-blue-600"
              />
            </label>

            {element.borderEnabled && (
              <>
                <NumberControl
                  label="Border Width"
                  value={element.borderWidth || 1}
                  min={1}
                  max={20}
                  onChange={(value) => update("borderWidth", value)}
                />
                <NumberControl
                  label="Corner Radius"
                  value={element.borderRadius}
                  min={0}
                  max={100}
                  onChange={(value) => update("borderRadius", value)}
                />
              </>
            )}
          </SettingSection>

          {element.kind !== "qr" && (
            <Button
              fullWidth
              color="error"
              variant="outlined"
              startIcon={<Trash2 size={16} />}
              onClick={onRemove}
            >
              Remove from Design
            </Button>
          )}
        </>
      )}
    </aside>
  );
}
