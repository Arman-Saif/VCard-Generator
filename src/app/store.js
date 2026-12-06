import { configureStore } from "@reduxjs/toolkit";

import fieldReducer from "../features/fields/fieldSlice";
import templateReducer from "../features/templates/templateSlice";

export const store = configureStore({
  reducer: {
    fields: fieldReducer,
    templates: templateReducer,
  },
});

store.subscribe(() => {
  try {
    const templates = store.getState().templates;

    localStorage.setItem(
      "smart-vcard-custom-templates",
      JSON.stringify(templates.customTemplates),
    );

    localStorage.setItem(
      "smart-vcard-preset-layouts",
      JSON.stringify(templates.presetLayouts),
    );
  } catch {
    // The app remains usable if browser storage is unavailable.
  }
});
