
import { createSlice, nanoid } from "@reduxjs/toolkit";

export const DEFAULT_FIELD_DEFINITIONS = Object.freeze([
  {
    key: "fullName",
    label: "Full Name",
    fieldType: "text",
    vCardProperty: "FN",
  },
  {
    key: "phone",
    label: "Phone Number",
    fieldType: "phone",
    vCardProperty: "TEL",
  },
  {
    key: "email",
    label: "Email Address",
    fieldType: "text",
    vCardProperty: "EMAIL",
  },
  {
    key: "organization",
    label: "Organization",
    fieldType: "text",
    vCardProperty: "ORG",
  },
  {
    key: "jobTitle",
    label: "Job Title / Role",
    fieldType: "text",
    vCardProperty: "TITLE",
  },
  {
    key: "website",
    label: "Website",
    fieldType: "url",
    vCardProperty: "URL",
  },
  {
    key: "address",
    label: "Address",
    fieldType: "text",
    vCardProperty: "ADR",
  },
]);

export const CUSTOM_FIELD_TYPES = [
  { value: "phone", label: "Number / Phone" },
  { value: "text", label: "Text / String" },
  { value: "url", label: "URL" },
];

const allowedFieldTypes = new Set(
  CUSTOM_FIELD_TYPES.map((type) => type.value)
);

const createDefaultFields = () =>
  DEFAULT_FIELD_DEFINITIONS.map((field) => ({
    id: nanoid(),
    key: field.key,
    label: field.label,
    value: "",
    fieldType: field.fieldType,
    vCardProperty: field.vCardProperty,
    isCustom: false,
    showInCard: true,
    showInQR: true,
  }));

const initialState = {
  fields: createDefaultFields(),
};

const fieldSlice = createSlice({
  name: "fields",
  initialState,

  reducers: {
    addCustomField: (state, action) => {
      const label =
        typeof action.payload === "string"
          ? action.payload
          : action.payload?.label;

      const cleanLabel =
        typeof label === "string" && label.trim()
          ? label.trim()
          : "New Field";

      state.fields.push({
        id: nanoid(),
        key: "custom",
        label: cleanLabel,
        value: "",
        fieldType: "text",
        isCustom: true,
        showInCard: false,
        showInQR: true,
      });
    },

    updateField: (state, action) => {
      const { id, changes } = action.payload;

      const field = state.fields.find((item) => item.id === id);

      // Only custom fields can have their label or type changed.
      if (!field || !field.isCustom || !changes) return;

      if (typeof changes.label === "string") {
        field.label = changes.label;
      }

      if (allowedFieldTypes.has(changes.fieldType)) {
        field.fieldType = changes.fieldType;
      }
    },

    updateFieldValue: (state, action) => {
      const { id, value } = action.payload;

      const field = state.fields.find((item) => item.id === id);

      if (!field) return;

      field.value = typeof value === "string" ? value : "";
    },

    setFieldVisibility: (state, action) => {
      const { id, key, value } = action.payload;

      const field = state.fields.find((item) => item.id === id);

      if (!field) return;

      if (key !== "showInCard" && key !== "showInQR") return;

      if (typeof value !== "boolean") return;

      const otherKey =
        key === "showInCard" ? "showInQR" : "showInCard";

      // Never allow both visibility options to be OFF.
      if (value === false && field[otherKey] === false) {
        return;
      }

      field[key] = value;
    },

    deleteCustomField: (state, action) => {
      const id = action.payload;

      state.fields = state.fields.filter(
        (field) => field.id !== id || !field.isCustom
      );
    },

    moveField: (state, action) => {
      const { id, direction } = action.payload;

      if (direction !== -1 && direction !== 1) return;

      const currentIndex = state.fields.findIndex(
        (field) => field.id === id
      );

      if (currentIndex === -1) return;

      const nextIndex = currentIndex + direction;

      if (nextIndex < 0 || nextIndex >= state.fields.length) {
        return;
      }

      const [selectedField] = state.fields.splice(currentIndex, 1);

      state.fields.splice(nextIndex, 0, selectedField);
    },

    resetFields: () => ({
      fields: createDefaultFields(),
    }),
  },
});

export const {
  addCustomField,
  updateField,
  updateFieldValue,
  setFieldVisibility,
  deleteCustomField,
  moveField,
  resetFields,
} = fieldSlice.actions;

export const selectFields = (state) => state.fields.fields;

export default fieldSlice.reducer;
