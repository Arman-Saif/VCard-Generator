import { QrCode } from "lucide-react";
import {
  DEFAULT_CARD_SIZE,
  getCardAspectRatio,
  getCardPreviewWidth,
  getCardSizeLabel,
  normaliseCardSize,
} from "./cardSize";

/*
 * Full Name and QR are anchored in the first row.
 * The remaining fields follow in the order stored by the template.
 */
export function getOrderedCardElements(elements = [], fields = []) {
  const fieldById = new Map(fields.map((field) => [field.id, field]));

  const nameElement = elements.find(
    (element) =>
      element.kind === "field" &&
      fieldById.get(element.fieldId)?.key === "fullName",
  );

  const qrElement = elements.find((element) => element.kind === "qr");

  const remaining = elements.filter(
    (element) =>
      element.id !== nameElement?.id &&
      element.id !== qrElement?.id,
  );

  return [
    ...(nameElement ? [nameElement] : []),
    ...(qrElement ? [qrElement] : []),
    ...remaining,
  ];
}

export function CardContentFit({ children }) {
  return <div className="card-content-grid">{children}</div>;
}

export function getCardElementStyle(element, field) {
  const width = Math.min(12, Math.max(1, Number(element.width) || 6));
  const fontSize = Math.max(6, Number(element.fontSize) || 12);
  const padding = Math.max(0, Number(element.padding) || 0);
  const marginTop = Math.max(0, Number(element.marginTop) || 0);
  const borderWidth = Math.max(0, Number(element.borderWidth) || 1);
  const borderRadius = Math.max(0, Number(element.borderRadius) || 0);

  const style = {
    gridColumn: `span ${width}`,
    textAlign: element.align || "left",
    padding: `${padding / 12}em`,
    marginTop: `${marginTop / 12}em`,
    border: element.borderEnabled
      ? `${borderWidth / 12}em solid ${element.borderColor || "#CBD5E1"}`
      : "1px solid transparent",
    borderRadius: `${borderRadius / 12}em`,
    backgroundColor: element.backgroundColor || "transparent",
    color:
      element.textColor && element.textColor !== "inherit"
        ? element.textColor
        : "inherit",
    fontSize: `clamp(5px, min(${(fontSize / 12) * 3}cqh, ${(fontSize / 12) * 1.8}cqw), ${fontSize}px)`,
    transform: `translate(${(Number(element.offsetX) || 0) / 12}em, ${(Number(element.offsetY) || 0) / 12}em)`,
    minWidth: 0,
    maxWidth: "100%",
    boxSizing: "border-box",
    overflowWrap: "anywhere",
    alignSelf: "start",
  };

  if (element.kind === "field" && field?.key === "fullName") {
    style.gridColumn = "1 / span 8";
    style.gridRow = "1";
  }

  if (element.kind === "qr") {
    style.gridColumn = "9 / span 4";
    style.gridRow = "1";
    style.justifySelf = "end";
    style.alignSelf = "start";
    style.width = "100%";
    style.maxWidth = "min(100%, 16cqw, 28cqh)";
  }

  return style;
}


export function CardElementView({
  element,
  field,
  qrDataUrl = "",
  qrLoading = false,
  mode = "preview",
  wrapperRef,
  onClick,
  className = "",
  children,
}) {
  if (!element) return null;

  let content = null;

  if (element.kind === "field") {
    if (!field) {
      content =
        mode === "editor" ? (
          <p className="text-xs text-red-500">
            This field no longer exists.
          </p>
        ) : null;
    } else if (!field.showInCard) {
      content =
        mode === "editor" ? (
          <div className="rounded border border-dashed border-amber-400 bg-amber-50 p-2 text-left text-xs text-amber-800">
            {field.label} is hidden by Field Engine visibility.
          </div>
        ) : null;
    } else {
      const hasValue =
        String(field.value ?? "").trim().length > 0;

      // Empty fields are visible only inside the builder.
      if (!hasValue && mode !== "editor") {
        content = null;
      } else {
        content = (
          <div className="min-w-0 max-w-full">
            <p className="mb-1 text-[0.72em] font-semibold uppercase tracking-wider opacity-60">
              {field.label}
            </p>

            <p
              className={`break-words font-medium leading-snug ${
                hasValue ? "" : "italic opacity-45"
              }`}
            >
              {hasValue
                ? field.value
                : `Enter ${String(
                    field.label || "field"
                  ).toLowerCase()} in Field Engine`}
            </p>
          </div>
        );
      }
    }
  } else if (element.kind === "qr") {
    content = (
      <div className="business-card-qr mx-auto flex aspect-square w-full items-center justify-center rounded-lg bg-white p-1.5">
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt="Contact QR code"
            className="h-full w-full object-contain"
          />
        ) : (
          <div className="flex flex-col items-center gap-1 text-slate-400">
            <QrCode size={25} />
            <span className="text-[9px]">
              {qrLoading ? "Preparing" : "QR Code"}
            </span>
          </div>
        )}
      </div>
    );
  } else if (element.kind === "box") {
    content = (
      <div className="flex min-h-8 items-center justify-center text-xs opacity-70">
        {element.content || "Border / Box"}
      </div>
    );
  } else if (element.kind === "container") {
    content = (
      <div className="flex min-h-10 items-center justify-center text-xs opacity-70">
        {element.content || "Div / Container"}
      </div>
    );
  } else if (element.kind === "paragraph") {
    content = (
      <p className="break-words text-sm">
        {element.content || "Your text here"}
      </p>
    );
  } else if (element.kind === "divider") {
    content = <hr className="border-current/30" />;
  } else if (element.kind === "spacer") {
    content = (
      <div
        style={{ height: `${element.height || 24}px` }}
        className="flex items-center justify-center text-[9px] opacity-30"
      >
        {mode === "editor" ? "SPACE" : null}
      </div>
    );
  }

  // Do not render empty field wrappers in preview.
  if (content === null) return null;

  return (
    <div
      ref={wrapperRef}
      data-card-element="true"
      style={getCardElementStyle(element, field)}
      onClick={onClick}
      className={`relative min-w-0 max-w-full rounded transition ${className}`}
    >
      {content}
      {children}
    </div>
  );
}


export function getCardContainerStyle(template) {
  const cardSize = normaliseCardSize(
    template?.cardSize || DEFAULT_CARD_SIZE,
  );
  const aspectRatio = getCardAspectRatio(cardSize);

  return {
    width: `${getCardPreviewWidth(cardSize)}px`,
    maxWidth: "100%",
    minWidth: 0,
    aspectRatio,
    boxSizing: "border-box",
    "--card-aspect-ratio": aspectRatio,
    "--card-width-print": `${cardSize.widthMm}mm`,
    "--card-height-print": `${cardSize.heightMm}mm`,
    ...(template?.backgroundColor
      ? { backgroundColor: template.backgroundColor }
      : {}),
    ...(template?.textColor ? { color: template.textColor } : {}),
  };
}

export default function CardRenderer({
  template,
  fields = [],
  qrDataUrl = "",
  qrLoading = false,
  mode = "preview",
  className = "",
}) {
  if (!template) return null;

  const cardSize = normaliseCardSize(
    template.cardSize || DEFAULT_CARD_SIZE,
  );
  const fieldById = new Map(fields.map((field) => [field.id, field]));
  const orderedElements = getOrderedCardElements(
    template.elements || [],
    fields,
  );

  return (
    <article
      data-card-export-root={mode === "preview" ? "true" : undefined}
      className={`business-card relative isolate mx-auto overflow-hidden rounded-2xl border p-0 shadow-xl ${
        template.cardClass ||
        "bg-white text-slate-900 border-slate-200"
      } ${className}`}
      style={getCardContainerStyle(template)}
      data-card-size={getCardSizeLabel(cardSize)}
    >
      <div className="pointer-events-none absolute -bottom-20 -right-14 z-0 h-48 w-48 rounded-full border border-current/10" />
      <div className="pointer-events-none absolute -bottom-12 -right-8 z-0 h-28 w-28 rounded-full border border-current/10" />

      <CardContentFit>
        {orderedElements.map((element) => (
          <CardElementView
            key={element.id}
            element={element}
            field={
              element.kind === "field"
                ? fieldById.get(element.fieldId)
                : null
            }
            qrDataUrl={qrDataUrl}
            qrLoading={qrLoading}
            mode={mode}
          />
        ))}

        {orderedElements.length === 0 && (
          <div className="col-span-12 flex min-h-32 flex-col items-center justify-center gap-2 text-center text-slate-500">
            <p className="text-sm font-medium">Your card is ready for design</p>
          </div>
        )}
      </CardContentFit>
    </article>
  );
}
