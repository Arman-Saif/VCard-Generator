import { useDraggable } from "@dnd-kit/react";

import {
  Box,
  FileText,
  GripVertical,
  Minus,
  PanelTop,
  QrCode,
  Square,
} from "lucide-react";

function LibraryItem({ item, disabled = false }) {
  const { ref, handleRef, isDragging } = useDraggable({
    id: `library:${item.kind}:${item.id}`,
    type: "library-item",
    disabled,
  });

  const Icon = item.icon || FileText;

  return (
    <div
      ref={ref}
      className={`
        flex items-center gap-2 rounded-lg border p-2.5
        transition
        ${
          disabled
            ? "cursor-not-allowed opacity-40"
            : "border-slate-200 bg-white hover:border-blue-400 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
        }
        ${isDragging ? "opacity-40" : ""}
      `}
    >
      <Icon size={17} className="shrink-0 text-slate-500" />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{item.label}</p>

        {item.description && (
          <p className="truncate text-[11px] text-slate-500">
            {item.description}
          </p>
        )}

        {disabled && <p className="text-[10px] text-blue-600">Already added</p>}
      </div>

      <button
        ref={handleRef}
        type="button"
        disabled={disabled}
        aria-label={`Drag ${item.label}`}
        className="shrink-0 cursor-grab rounded p-1 text-slate-400 hover:bg-slate-100 active:cursor-grabbing dark:hover:bg-slate-800"
      >
        <GripVertical size={16} />
      </button>
    </div>
  );
}

export default function ElementLibrary({ fields, elements }) {
  const addedFieldIds = new Set(
    elements
      .filter((element) => element.kind === "field")
      .map((element) => element.fieldId),
  );

  const hasQr = elements.some((element) => element.kind === "qr");

  const structures = [
    {
      id: "qr",
      label: "QR Code",
      description: "Contact information QR",
      icon: QrCode,
    },
    {
      id: "box",
      label: "Border / Box",
      description: "A bordered design block",
      icon: Square,
    },
    {
      id: "container",
      label: "Div / Container",
      description: "A visual content block",
      icon: PanelTop,
    },
    {
      id: "paragraph",
      label: "Paragraph / Text",
      description: "Decorative text",
      icon: FileText,
    },
    {
      id: "divider",
      label: "Divider",
      description: "A horizontal line",
      icon: Minus,
    },
    {
      id: "spacer",
      label: "Spacer",
      description: "An empty spacing block",
      icon: Box,
    },
  ];

  return (
    <aside className="space-y-5">
      <div>
        <h3 className="mb-1 text-sm font-semibold">Contact Fields</h3>

        <p className="mb-3 text-xs text-slate-500">
          Drag registered information onto your card.
        </p>

        <div className="space-y-2">
          {fields.map((field) => (
            <LibraryItem
              key={field.id}
              item={{
                id: field.id,
                kind: "field",
                label: field.label,
                description: "Field Engine data",
                icon: FileText,
              }}
              disabled={addedFieldIds.has(field.id)}
            />
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-1 text-sm font-semibold">Design Elements</h3>

        <p className="mb-3 text-xs text-slate-500">
          Drag these elements to customize your layout.
        </p>

        <div className="space-y-2">
          {structures.map((item) => (
            <LibraryItem
              key={item.id}
              item={{
                ...item,
                kind: "structure",
              }}
              disabled={item.id === "qr" && hasQr}
            />
          ))}
        </div>
      </div>
    </aside>
  );
}
