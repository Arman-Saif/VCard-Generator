
import {
  Phone,
  Mail,
  Globe,
  MapPin,
  Building2,
  Sparkles,
  QrCode,
} from "lucide-react";

import { getTemplateById } from "./templateRegistry";

const FIELD_ICONS = {
  phone: Phone,
  email: Mail,
  website: Globe,
  address: MapPin,
  organization: Building2,
};

function ContactItem({ field, template }) {
  const Icon = FIELD_ICONS[field.key] || Sparkles;

  return (
    <div className="flex min-w-0 items-start gap-2">
      <Icon
        size={13}
        className="mt-0.5 shrink-0 opacity-70"
      />

      <div className="min-w-0 flex-1">
        <p
          className={`text-[clamp(7px,0.9vw,10px)] font-semibold uppercase tracking-wider opacity-65 ${template.styles.label}`}
        >
          {field.label}
        </p>

        <p
          className={`mt-0.5 break-words text-[clamp(9px,1.15vw,13px)] font-medium leading-snug ${template.styles.value}`}
        >
          {field.value}
        </p>
      </div>
    </div>
  );
}

export default function TemplateRenderer({
  fields = [],
  templateId = "minimal",
  qrDataUrl = "",
  qrLoading = false,
}) {
  const template = getTemplateById(templateId);

  // Only show fields enabled for the contact card.
  const visibleFields = fields.filter(
    (field) =>
      field.showInCard &&
      String(field.value ?? "").trim() !== ""
  );

  const getField = (key) =>
    visibleFields.find((field) => field.key === key);

  const nameField = getField("fullName");
  const roleField = getField("jobTitle");

  const otherFields = visibleFields.filter(
    (field) =>
      field.key !== "fullName" &&
      field.key !== "jobTitle"
  );

  // Organize the card into two information areas.
  const leftFields = otherFields.filter(
    (field) =>
      ["organization", "address"].includes(field.key) ||
      field.isCustom
  );

  const rightFields = otherFields.filter(
    (field) => !leftFields.includes(field)
  );

  const hasInformation = visibleFields.length > 0;
  const hasName = Boolean(nameField);

  const displayName = nameField?.value || "Your Name";

  const initials = hasName
    ? displayName
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("")
    : "VC";

  const isProfessional = template.id === "professional";
  const isCreative = template.id === "creative";

  return (
    <article
      className={`
        business-card
        relative isolate mx-auto flex w-full max-w-[700px]
        flex-col overflow-hidden rounded-2xl border
        shadow-xl
        ${template.styles.card}
      `}
    >
      {/* Decorative template accents */}
      <div
        className={`absolute inset-x-0 top-0 z-10 h-1.5 ${template.styles.accent}`}
      />

      <div className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full border border-current/10" />

      <div className="pointer-events-none absolute -bottom-16 -right-8 h-40 w-40 rounded-full border border-current/10" />

      {isCreative && (
        <div className="pointer-events-none absolute -right-12 top-10 h-36 w-36 rounded-full bg-white/10 blur-2xl" />
      )}

      {/* Main content */}
      <div className="relative z-[1] flex h-full min-h-0 flex-col p-[4%] sm:p-[4.5%]">

        {/* TOP: Identity + QR */}
        <div className="flex min-h-0 flex-[1.15] items-start justify-between gap-3 sm:gap-5">

          {/* Identity */}
          <div className="flex min-w-0 flex-1 gap-2.5 sm:gap-4">

            {/* Monogram */}
            <div
              className={`
                flex aspect-square h-9 shrink-0 items-center
                justify-center rounded-xl text-xs font-bold
                sm:h-12 sm:text-base
                ${template.styles.accent}
              `}
            >
              {initials}
            </div>

            <div className="min-w-0 flex-1 pt-0.5">

              <p
                className={`mb-1 text-[clamp(7px,0.9vw,10px)] font-semibold uppercase tracking-[0.2em] opacity-65 ${template.styles.metadata}`}
              >
                {hasInformation
                  ? "DIGITAL CONTACT CARD"
                  : "YOUR PERSONAL IDENTITY"}
              </p>

              <h2
                className={`
                  break-words text-[clamp(15px,2.5vw,27px)]
                  font-bold leading-tight
                  ${template.styles.name}
                  ${hasName ? "" : "opacity-75"}
                `}
              >
                {displayName}
              </h2>

              {roleField ? (
                <p
                  className={`mt-1 break-words text-[clamp(9px,1.3vw,14px)] font-medium ${template.styles.metadata}`}
                >
                  {roleField.value}
                </p>
              ) : (
                <p
                  className={`mt-1 text-[clamp(8px,1vw,11px)] ${template.styles.metadata} opacity-70`}
                >
                  Digital Business Card
                </p>
              )}

              {/* Small decorative accent */}
              <div
                className={`mt-3 h-1 w-10 rounded-full sm:w-14 ${template.styles.accent}`}
              />
            </div>
          </div>

          {/* QR area embedded inside the card */}
          <div className="flex shrink-0 flex-col items-center gap-1.5">
            <div className="aspect-square w-[24%] min-w-[64px] max-w-[120px] rounded-lg bg-white p-1.5 shadow-sm sm:min-w-[80px] sm:p-2">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="Contact information QR code"
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-1 rounded border border-dashed border-slate-300 text-slate-400">
                  <QrCode size={24} />

                  <span className="text-center text-[7px] font-semibold tracking-wide">
                    {qrLoading ? "PREPARING" : "QR PREVIEW"}
                  </span>
                </div>
              )}
            </div>

            <p
              className={`text-center text-[clamp(6px,0.8vw,9px)] font-semibold uppercase tracking-wider ${template.styles.metadata}`}
            >
              {qrDataUrl ? "SCAN TO CONNECT" : "QR CODE"}
            </p>
          </div>
        </div>

        {/* BOTTOM: Contact information */}
        <div
          className={`
            flex min-h-0 flex-[0.85] flex-col justify-end
            border-t border-current/15 pt-3 sm:pt-4
          `}
        >
          {otherFields.length > 0 ? (
            <div className="grid min-h-0 grid-cols-2 gap-x-4 gap-y-2 sm:gap-x-7 sm:gap-y-3">

              {/* Left information column */}
              <div className="flex min-w-0 flex-col gap-2 sm:gap-3">
                {leftFields.map((field) => (
                  <ContactItem
                    key={field.id}
                    field={field}
                    template={template}
                  />
                ))}
              </div>

              {/* Right information column */}
              <div className="flex min-w-0 flex-col gap-2 sm:gap-3">
                {rightFields.map((field) => (
                  <ContactItem
                    key={field.id}
                    field={field}
                    template={template}
                  />
                ))}
              </div>
            </div>
          ) : (
            /* Beautiful fallback when contact details are missing */
            <div className="flex flex-1 items-center justify-between gap-3">
              <div className="min-w-0">
                <p
                  className={`text-[clamp(9px,1.3vw,14px)] font-semibold ${template.styles.name}`}
                >
                  {hasInformation
                    ? "Make your connection"
                    : "Your identity. Your connection."}
                </p>

                <p
                  className={`mt-1 max-w-xs text-[clamp(8px,1vw,11px)] leading-relaxed ${template.styles.metadata}`}
                >
                  {hasInformation
                    ? "Add more contact details to complete your card."
                    : "Add your details to create a personal business card."}
                </p>
              </div>

              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${template.styles.accent}`}
              >
                <Sparkles size={17} />
              </div>
            </div>
          )}
        </div>

        {/* Tiny card footer */}
        <div
          className={`mt-2 flex shrink-0 items-center justify-between gap-2 border-t border-current/10 pt-2 text-[clamp(6px,0.75vw,9px)] uppercase tracking-wider ${template.styles.metadata}`}
        >
          <span>SMART VCARD</span>
          <span>CONNECT • SHARE • SAVE</span>
        </div>
      </div>
    </article>
  );
}
