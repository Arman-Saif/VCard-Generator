import { createSlice, nanoid } from "@reduxjs/toolkit";
import { TEMPLATE_REGISTRY } from "./templateRegistry";
import { DEFAULT_CARD_SIZE, normaliseCardSize } from "./cardSize";

const STORAGE_KEY = "smart-vcard-custom-templates";
const PRESET_STORAGE_KEY = "smart-vcard-preset-layouts";

/**
 * Remove background-image URL settings recursively.
 *
 * Preserves:
 * - backgroundColor
 * - textColor
 * - website URLs
 * - QR code data
 *
 * Removes:
 * - backgroundImage
 * - backgroundImageUrl
 * - backgroundUrl
 * - bgImage
 * - bgImageUrl
 * - bgUrl
 */
function stripBackgroundImageSettings(value, parentKey = "") {
  if (Array.isArray(value)) {
    return value.map((item) => stripBackgroundImageSettings(item));
  }

  if (typeof value === "string") {
    if (
      parentKey.toLowerCase().includes("class") ||
      parentKey.toLowerCase() === "card"
    ) {
      return value
        .replace(/(^|\s)\S*bg-\[[^\]]*url\s*\([^\]]*\)[^\]]*\](?=\s|$)/gi, "$1")
        .trim();
    }

    if (
      ["background", "bg"].includes(parentKey.toLowerCase()) &&
      /url\s*\(/i.test(value)
    ) {
      return "";
    }

    return value;
  }

  if (!value || typeof value !== "object") {
    return value;
  }

  const cleaned = {};

  for (const [key, nestedValue] of Object.entries(value)) {
    const normalizedKey = key.replace(/[^a-z0-9]/gi, "").toLowerCase();

    const isBackgroundImageSetting =
      (normalizedKey.includes("background") ||
        normalizedKey.startsWith("bg")) &&
      (normalizedKey.includes("image") ||
        normalizedKey.includes("img") ||
        normalizedKey.includes("url") ||
        normalizedKey.includes("src"));

    // Remove background image URL properties.
    if (isBackgroundImageSetting) continue;

    // Also remove URL properties inside a background object.
    const isBackgroundContainer =
      normalizedKey === "background" || normalizedKey === "bg";

    if (
      isBackgroundContainer &&
      typeof nestedValue === "object" &&
      nestedValue !== null
    ) {
      cleaned[key] = stripBackgroundImageSettings(nestedValue, key);
      continue;
    }

    if (
      ["background", "bg"].includes(parentKey.toLowerCase()) &&
      ["url", "src", "image", "img"].includes(normalizedKey)
    ) {
      continue;
    }

    cleaned[key] = stripBackgroundImageSettings(nestedValue, key);
  }

  return cleaned;
}

function loadStorage(key) {
  try {
    if (typeof window === "undefined") return [];

    const value = window.localStorage.getItem(key);
    const parsed = value ? JSON.parse(value) : [];

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function createQrElement() {
  return {
    id: nanoid(),
    kind: "qr",
    width: 4,
    align: "center",
    offsetX: 0,
    offsetY: 0,
    padding: 4,
    marginTop: 0,
    backgroundColor: "#FFFFFF",
    borderEnabled: true,
    borderColor: "#CBD5E1",
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 12,
  };
}

function ensureQrElement(elements = [], fields = []) {
  const safeElements = Array.isArray(elements) ? [...elements] : [];

  const qrIndexes = safeElements
    .map((element, index) => (element.kind === "qr" ? index : -1))
    .filter((index) => index >= 0);

  if (qrIndexes.length > 0) {
    const firstQrIndex = qrIndexes[0];

    return safeElements.filter(
      (element, index) => element.kind !== "qr" || index === firstQrIndex,
    );
  }

  const fullNameIndex = safeElements.findIndex(
    (element) =>
      element.kind === "field" &&
      fields.some(
        (field) => field.id === element.fieldId && field.key === "fullName",
      ),
  );

  const firstFieldIndex = safeElements.findIndex(
    (element) => element.kind === "field",
  );

  const insertionIndex =
    fullNameIndex >= 0
      ? fullNameIndex + 1
      : firstFieldIndex >= 0
        ? firstFieldIndex + 1
        : 0;

  safeElements.splice(insertionIndex, 0, createQrElement());

  return safeElements;
}

/**
 * Load and migrate saved templates.
 * Old background-image URL settings are removed from storage.
 */
function loadTemplateStorage(key) {
  const isPresetStorage = key === PRESET_STORAGE_KEY;

  const templates = loadStorage(key).map((savedTemplate) => {
    const template = stripBackgroundImageSettings(savedTemplate) || {};

    const migrated = {
      ...template,
      elements: ensureQrElement(template.elements),
      cardSize: normaliseCardSize(template.cardSize || DEFAULT_CARD_SIZE),
    };

    // Replace the previously saved Creative gradient class
    // with the current solid style.
    if (isPresetStorage && template.id === "creative") {
      const creativePreset = TEMPLATE_REGISTRY.find(
        (item) => item.id === "creative",
      );

      if (creativePreset) {
        migrated.cardClass = stripBackgroundImageSettings(
          creativePreset.styles.card,
          "cardClass",
        );

        migrated.styles = stripBackgroundImageSettings(creativePreset.styles);
      }
    }

    return migrated;
  });

  // Persist the cleaned templates so old background-image
  // settings do not return on the next application load.
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(key, JSON.stringify(templates));
    }
  } catch {
    // The application remains usable if storage fails.
  }

  return templates;
}

function getDefaultWidth(field) {
  return field.key === "fullName" ? 8 : 6;
}

function createFieldElement(field) {
  return {
    id: nanoid(),
    kind: "field",
    fieldId: field.id,
    width: getDefaultWidth(field),
    align: "left",
    offsetX: 0,
    offsetY: 0,
    padding: 4,
    marginTop: 0,
    backgroundColor: "transparent",
    textColor: "inherit",
    borderEnabled: false,
    borderColor: "#CBD5E1",
    borderWidth: 1,
    borderRadius: 6,
    fontSize: 12,
  };
}

function createInitialElements(fields) {
  const elements = [];

  const name = fields.find((field) => field.key === "fullName");

  if (name) {
    elements.push(createFieldElement(name));
  }

  elements.push(createQrElement());

  fields
    .filter((field) => field.key !== "fullName")
    .forEach((field) => elements.push(createFieldElement(field)));

  return elements;
}

function createPresetLayout(templateId, fields) {
  const preset = TEMPLATE_REGISTRY.find((item) => item.id === templateId);

  if (!preset) return null;

  const safeStyles = stripBackgroundImageSettings(preset.styles || {});

  return {
    id: preset.id,
    name: preset.name,
    isCustom: false,

    cardClass: stripBackgroundImageSettings(
      preset.styles?.card || "",
      "cardClass",
    ),

    styles: safeStyles,

    backgroundColor: null,
    textColor: null,

    cardSize: { ...DEFAULT_CARD_SIZE },

    layoutVersion: 2,

    elements: createInitialElements(fields),

    syncedFieldIds: fields.map((field) => field.id),
  };
}

function createCustomLayout(name, fields) {
  return {
    id: `custom-${nanoid()}`,
    name: name.trim() || "My Custom Template",

    isCustom: true,

    cardClass: "bg-white text-slate-900 border border-slate-200 shadow-lg",

    styles: {},

    backgroundColor: "#FFFFFF",
    textColor: "#172033",

    cardSize: { ...DEFAULT_CARD_SIZE },

    layoutVersion: 2,

    elements: createInitialElements(fields),

    syncedFieldIds: fields.map((field) => field.id),
  };
}

function findTemplate(state, templateId) {
  return (
    state.customTemplates.find((item) => item.id === templateId) ||
    state.presetLayouts.find((item) => item.id === templateId)
  );
}

const ELEMENT_CHANGE_KEYS = new Set([
  "width",
  "align",
  "offsetX",
  "offsetY",
  "padding",
  "marginTop",
  "backgroundColor",
  "textColor",
  "borderEnabled",
  "borderColor",
  "borderWidth",
  "borderRadius",
  "fontSize",
  "content",
  "height",
]);

const initialState = {
  selectedTemplateId: "minimal",

  customTemplates: loadTemplateStorage(STORAGE_KEY),

  presetLayouts: loadTemplateStorage(PRESET_STORAGE_KEY),
};

const templateSlice = createSlice({
  name: "templates",
  initialState,

  reducers: {
    selectTemplate: (state, action) => {
      state.selectedTemplateId = action.payload;
    },

    ensurePresetLayout: (state, action) => {
      const { templateId, fields } = action.payload;

      const exists = state.presetLayouts.some((item) => item.id === templateId);

      if (exists) return;

      const layout = createPresetLayout(templateId, fields);

      if (layout) {
        state.presetLayouts.push(layout);
      }
    },

    createCustomTemplate: {
      reducer: (state, action) => {
        const safeTemplate = stripBackgroundImageSettings(action.payload);

        state.customTemplates.push(safeTemplate);
        state.selectedTemplateId = safeTemplate.id;
      },

      prepare: ({ name, fields = [] }) => ({
        payload: createCustomLayout(name, fields),
      }),
    },

    updateCustomTemplate: (state, action) => {
      const { templateId, changes } = action.payload;

      const template = findTemplate(state, templateId);

      if (!template || !changes) return;

      // Only explicitly supported properties can be changed.
      if (template.isCustom && typeof changes.name === "string") {
        template.name = changes.name.trim() || "My Custom Template";
      }

      if (
        typeof changes.backgroundColor === "string" &&
        (/^#[0-9A-Fa-f]{6}$/.test(changes.backgroundColor) ||
          changes.backgroundColor === "transparent")
      ) {
        template.backgroundColor = changes.backgroundColor;
      }

      if (
        typeof changes.textColor === "string" &&
        /^#[0-9A-Fa-f]{6}$/.test(changes.textColor)
      ) {
        template.textColor = changes.textColor;
      }

      if (changes.cardSize && typeof changes.cardSize === "object") {
        template.cardSize = normaliseCardSize({
          ...template.cardSize,
          ...changes.cardSize,
        });
      }
    },

    addCanvasElement: {
      reducer: (state, action) => {
        const { templateId, element, index } = action.payload;

        const template = findTemplate(state, templateId);

        if (!template) return;

        if (
          element.kind === "qr" &&
          template.elements.some((item) => item.kind === "qr")
        ) {
          return;
        }

        if (
          element.kind === "field" &&
          template.elements.some(
            (item) => item.kind === "field" && item.fieldId === element.fieldId,
          )
        ) {
          return;
        }

        const position = Number.isInteger(index)
          ? Math.max(0, Math.min(index, template.elements.length))
          : template.elements.length;

        // Sanitize incoming elements before storing them.
        const safeElement = stripBackgroundImageSettings(element);

        template.elements.splice(position, 0, safeElement);
      },

      prepare: ({ templateId, element, index }) => ({
        payload: {
          templateId,
          index,

          element: {
            id: nanoid(),

            width: 12,
            align: "left",

            offsetX: 0,
            offsetY: 0,

            padding: 8,
            marginTop: 0,

            backgroundColor: "transparent",
            textColor: "inherit",

            borderEnabled: false,
            borderColor: "#CBD5E1",
            borderWidth: 1,
            borderRadius: 8,

            fontSize: 12,

            ...element,
          },
        },
      }),
    },

    updateCanvasElement: (state, action) => {
      const { templateId, elementId, changes } = action.payload;

      const template = findTemplate(state, templateId);

      const element = template?.elements.find((item) => item.id === elementId);

      if (!element || !changes) return;

      // Whitelist prevents unsupported properties,
      // including background-image URLs, from being added.
      Object.entries(changes).forEach(([key, value]) => {
        if (ELEMENT_CHANGE_KEYS.has(key)) {
          element[key] = value;
        }
      });
    },

    removeCanvasElement: (state, action) => {
      const { templateId, elementId } = action.payload;

      const template = findTemplate(state, templateId);

      if (!template) return;

      const element = template.elements.find((item) => item.id === elementId);

      // QR element cannot be removed.
      if (!element || element.kind === "qr") {
        return;
      }

      template.elements = template.elements.filter(
        (item) => item.id !== elementId,
      );
    },

    reorderCanvasElements: (state, action) => {
      const { templateId, fromIndex, toIndex } = action.payload;

      const template = findTemplate(state, templateId);

      if (!template) return;

      const elements = template.elements;

      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= elements.length ||
        toIndex >= elements.length ||
        fromIndex === toIndex
      ) {
        return;
      }

      const [moved] = elements.splice(fromIndex, 1);

      elements.splice(toIndex, 0, moved);
    },

    moveCanvasElement: (state, action) => {
      const { templateId, elementId, direction } = action.payload;

      const template = findTemplate(state, templateId);

      if (!template || (direction !== -1 && direction !== 1)) {
        return;
      }

      const elements = template.elements;

      const currentIndex = elements.findIndex((item) => item.id === elementId);

      if (currentIndex === -1) return;

      const nextIndex = currentIndex + direction;

      if (nextIndex < 0 || nextIndex >= elements.length) {
        return;
      }

      const [moved] = elements.splice(currentIndex, 1);

      elements.splice(nextIndex, 0, moved);
    },

    syncCustomTemplateFields: (state, action) => {
      const { templateId, fields } = action.payload;

      const template = findTemplate(state, templateId);

      if (!template) return;

      template.elements = ensureQrElement(template.elements, fields);

      // One-time migration:
      // Previous defaults used 8 columns for Job Title
      // and 12 for Address.
      // Current default is a balanced two-column grid.
      if ((template.layoutVersion || 0) < 2) {
        template.elements.forEach((element) => {
          if (element.kind !== "field") return;

          const field = fields.find((item) => item.id === element.fieldId);

          if (!field) return;

          if (field.key === "fullName") {
            element.width = 8;
          } else if (
            [
              "phone",
              "email",
              "organization",
              "jobTitle",
              "website",
              "address",
              "custom",
            ].includes(field.key)
          ) {
            if ([6, 8, 12].includes(Number(element.width))) {
              element.width = 6;
            }
          }
        });

        template.layoutVersion = 2;
      }

      const validIds = new Set(fields.map((field) => field.id));

      template.elements = template.elements.filter(
        (element) => element.kind !== "field" || validIds.has(element.fieldId),
      );

      if (!Array.isArray(template.syncedFieldIds)) {
        template.syncedFieldIds = template.elements
          .filter((item) => item.kind === "field")
          .map((item) => item.fieldId);
      }

      template.syncedFieldIds = template.syncedFieldIds.filter((id) =>
        validIds.has(id),
      );

      const knownIds = new Set(template.syncedFieldIds);

      fields.forEach((field) => {
        if (knownIds.has(field.id)) return;

        template.elements.push(createFieldElement(field));

        template.syncedFieldIds.push(field.id);
      });
    },

    deleteCustomTemplate: (state, action) => {
      const id = action.payload;

      state.customTemplates = state.customTemplates.filter(
        (item) => item.id !== id,
      );

      if (state.selectedTemplateId === id) {
        state.selectedTemplateId = "minimal";
      }
    },
  },
});

export const {
  selectTemplate,
  ensurePresetLayout,
  createCustomTemplate,
  updateCustomTemplate,
  addCanvasElement,
  updateCanvasElement,
  removeCanvasElement,
  reorderCanvasElements,
  moveCanvasElement,
  syncCustomTemplateFields,
  deleteCustomTemplate,
} = templateSlice.actions;

export const selectCustomTemplates = (state) => state.templates.customTemplates;

export const selectPresetLayouts = (state) => state.templates.presetLayouts;

export default templateSlice.reducer;
