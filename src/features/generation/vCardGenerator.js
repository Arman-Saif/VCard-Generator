const DEFAULT_PROPERTY_BY_KEY = {
  fullName: "FN",
  phone: "TEL",
  email: "EMAIL",
  organization: "ORG",
  jobTitle: "TITLE",
  website: "URL",
  address: "ADR",
};

const CUSTOM_PROPERTY_BY_TYPE = {
  phone: "TEL",
  text: "NOTE",
  url: "URL",
};

// Escape special characters used in vCard text values.
function escapeVCardText(value) {
  return String(value ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

// Get the vCard property for a field.
function getVCardProperty(field) {
  if (field.isCustom) {
    return CUSTOM_PROPERTY_BY_TYPE[field.fieldType] || "NOTE";
  }

  return field.vCardProperty || DEFAULT_PROPERTY_BY_KEY[field.key] || "NOTE";
}

// Create the structured N property from a full name.
// vCard N format: Family;Given;Additional;Prefix;Suffix
function createNameProperty(fullName) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);

  const family = parts.length > 1 ? parts.pop() : "";
  const given = parts.join(" ");

  return `N:${escapeVCardText(family)};${escapeVCardText(given)};;;`;
}

// Fold lines so that each line is no longer than 75 UTF-8 octets.
// Continuation lines begin with one space.
function foldVCardLine(line, maxBytes = 75) {
  const encoder = new TextEncoder();

  let currentLine = "";
  let currentBytes = 0;
  const foldedLines = [];

  for (const character of line) {
    const characterBytes = encoder.encode(character).length;

    if (currentBytes + characterBytes > maxBytes) {
      foldedLines.push(currentLine);

      currentLine = ` ${character}`;
      currentBytes = 1 + characterBytes;
    } else {
      currentLine += character;
      currentBytes += characterBytes;
    }
  }

  foldedLines.push(currentLine);

  return foldedLines.join("\r\n");
}

function createPropertyLine(field) {
  const value = String(field.value ?? "").trim();
  const property = getVCardProperty(field);

  if (!value) return null;

  switch (property) {
    case "FN":
    case "N":
      // These are generated separately.
      return null;

    case "TEL":
      return `TEL;TYPE=CELL,VOICE:${escapeVCardText(value)}`;

    case "EMAIL":
      return `EMAIL;TYPE=INTERNET:${escapeVCardText(value)}`;

    case "URL":
      return `URL:${escapeVCardText(value)}`;

    case "ORG":
      return `ORG:${escapeVCardText(value)}`;

    case "TITLE":
      return `TITLE:${escapeVCardText(value)}`;

    case "ADR":
      // Put the provided address into the street component.
      return `ADR;TYPE=WORK:;;${escapeVCardText(value)};;;;`;

    case "NOTE": {
      const label = field.isCustom
        ? field.label.trim() || "Additional Information"
        : field.label;

      return `NOTE:${escapeVCardText(`${label}: ${value}`)}`;
    }

    default:
      return `NOTE:${escapeVCardText(`${field.label}: ${value}`)}`;
  }
}

export function generateVCard(fields = []) {
  // Only include fields enabled for QR/vCard and containing a value.
  const qrFields = fields.filter(
    (field) => field.showInQR && String(field.value ?? "").trim() !== "",
  );

  if (qrFields.length === 0) {
    throw new Error(
      "No QR-enabled contact values found. Add a value and enable QR visibility.",
    );
  }

  // Find the Full Name only if it is enabled for QR.
  const fullNameField = qrFields.find(
    (field) => field.key === "fullName" || getVCardProperty(field) === "FN",
  );

  const fullName =
    String(fullNameField?.value ?? "").trim() || "Unnamed Contact";

  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "PRODID:-//Smart vCard Generator//EN",
    `FN:${escapeVCardText(fullName)}`,
    createNameProperty(fullName),
  ];

  for (const field of qrFields) {
    // FN and N are already created above.
    if (
      field.key === "fullName" ||
      getVCardProperty(field) === "FN" ||
      getVCardProperty(field) === "N"
    ) {
      continue;
    }

    const propertyLine = createPropertyLine(field);

    if (propertyLine) {
      lines.push(propertyLine);
    }
  }

  lines.push("END:VCARD");

  return lines.map((line) => foldVCardLine(line)).join("\r\n") + "\r\n";
}
