import { useDroppable } from "@dnd-kit/react";
import { useSortable } from "@dnd-kit/react/sortable";
import {
  ChevronDown,
  ChevronUp,
  GripVertical,
  Trash2,
} from "lucide-react";

import {
  CardContentFit,
  CardElementView,
  getCardContainerStyle,
  getOrderedCardElements,
} from "../templates/CardRenderer";
import {
  DEFAULT_CARD_SIZE,
  getCardSizeLabel,
  normaliseCardSize,
} from "../templates/cardSize";

function SortableCanvasElement({
  element,
  index,
  field,
  selected,
  onSelect,
  onMove,
  onRemove,
  isLast,
  qrDataUrl,
  qrLoading,
}) {
  const {
    ref,
    handleRef,
    isDragging,
    isDropTarget,
  } = useSortable({
    id: element.id,
    index,
    type: "canvas-element",
    accept: ["canvas-element", "library-item"],
    group: "card-elements",
  });

  return (
    <CardElementView
      wrapperRef={ref}
      element={element}
      field={field}
      qrDataUrl={qrDataUrl}
      qrLoading={qrLoading}
      mode="editor"
      onClick={(event) => {
        event.stopPropagation();
        onSelect(element.id);
      }}
      className={`group relative cursor-pointer ${
        selected
          ? "z-20 outline outline-2 outline-blue-500 outline-offset-2"
          : "hover:outline hover:outline-1 hover:outline-blue-300"
      } ${isDropTarget ? "ring-2 ring-blue-300" : ""} ${
        isDragging ? "opacity-40" : ""
      }`}
    >
      <div
        className={`absolute top-1 right-1 z-30 flex items-center gap-0.5 rounded-lg border border-slate-200 bg-white p-1 shadow-md dark:border-slate-600 dark:bg-slate-800 ${
          selected
            ? "visible opacity-100"
            : "invisible opacity-0 group-hover:visible group-hover:opacity-100"
        } ${isDragging ? "pointer-events-none" : ""}`}
      >
        <button
          ref={handleRef}
          type="button"
          title="Drag to rearrange"
          aria-label="Drag element"
          className="flex h-7 w-7 cursor-grab items-center justify-center rounded text-slate-500 hover:bg-slate-100 active:cursor-grabbing dark:hover:bg-slate-700"
        >
          <GripVertical size={15} />
        </button>

        <div className="mx-0.5 h-5 w-px bg-slate-200 dark:bg-slate-600" />

        <button
          type="button"
          title="Move up"
          aria-label="Move element up"
          disabled={index === 0}
          onPointerDown={(event) => event.stopPropagation()}
          onMouseDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            onMove(-1);
          }}
          className="flex h-7 w-7 items-center justify-center rounded text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          <ChevronUp size={16} />
        </button>

        <button
          type="button"
          title="Move down"
          aria-label="Move element down"
          disabled={isLast}
          onPointerDown={(event) => event.stopPropagation()}
          onMouseDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            onMove(1);
          }}
          className="flex h-7 w-7 items-center justify-center rounded text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          <ChevronDown size={16} />
        </button>

        {element.kind !== "qr" && (
          <>
            <div className="mx-0.5 h-5 w-px bg-slate-200 dark:bg-slate-600" />
            <button
              type="button"
              title="Remove from design"
              aria-label="Delete element"
              onPointerDown={(event) => event.stopPropagation()}
              onMouseDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onRemove();
              }}
              className="flex h-7 w-7 items-center justify-center rounded text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
            >
              <Trash2 size={15} />
            </button>
          </>
        )}
      </div>
    </CardElementView>
  );
}

export default function DesignCanvas({
  template,
  fields,
  selectedElementId,
  onSelectElement,
  onMoveElement,
  onRemoveElement,
  qrDataUrl,
  qrLoading,
}) {
  const { ref, isDropTarget } = useDroppable({
    id: "canvas-dropzone",
    accept: "library-item",
  });

  const size = normaliseCardSize(
    template.cardSize || DEFAULT_CARD_SIZE,
  );
  const sizeLabel = getCardSizeLabel(size);
  const fieldById = new Map(fields.map((field) => [field.id, field]));
  const orderedElements = getOrderedCardElements(
    template.elements || [],
    fields,
  );

  const handleCardClick = (event) => {
    if (!event.target.closest('[data-card-element="true"]')) {
      onSelectElement(null);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">Edit Selected Template</h3>
          <p className="text-xs text-slate-500">
            Select an element, move it, or drag its handle to rearrange.
          </p>
        </div>
        <span className="rounded-full bg-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {sizeLabel}
        </span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-100 p-3 dark:border-slate-700 dark:bg-slate-900 sm:p-5">
        <div
          ref={ref}
          onClick={handleCardClick}
          className={`business-card relative isolate mx-auto overflow-hidden rounded-xl border p-0 shadow-xl ${
            template.cardClass ||
            "bg-white text-slate-900 border-slate-200"
          } ${isDropTarget ? "ring-4 ring-blue-400 ring-inset" : ""}`}
          style={getCardContainerStyle(template)}
        >
          <div className="pointer-events-none absolute -bottom-20 -right-14 z-0 h-48 w-48 rounded-full border border-current/10" />
          <div className="pointer-events-none absolute -bottom-12 -right-8 z-0 h-28 w-28 rounded-full border border-current/10" />

          <CardContentFit>
            {orderedElements.length === 0 ? (
              <div className="col-span-12 flex min-h-32 flex-col items-center justify-center gap-2 text-center text-slate-500">
                <GripVertical size={26} />
                <p className="text-sm font-medium">
                  Your card is ready for design
                </p>
                <p className="text-xs">
                  Drag elements from the left panel.
                </p>
              </div>
            ) : (
              orderedElements.map((element) => {
                const actualIndex = template.elements.findIndex(
                  (item) => item.id === element.id,
                );

                return (
                  <SortableCanvasElement
                    key={element.id}
                    element={element}
                    index={actualIndex}
                    isLast={actualIndex === template.elements.length - 1}
                    field={
                      element.kind === "field"
                        ? fieldById.get(element.fieldId)
                        : null
                    }
                    selected={selectedElementId === element.id}
                    onSelect={onSelectElement}
                    onMove={(direction) =>
                      onMoveElement(element.id, direction)
                    }
                    onRemove={() => onRemoveElement(element.id)}
                    qrDataUrl={qrDataUrl}
                    qrLoading={qrLoading}
                  />
                );
              })
            )}
          </CardContentFit>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
        <span>{template.elements.length} design elements</span>
        <span>Click blank space for card settings</span>
      </div>
    </div>
  );
}
