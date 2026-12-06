export const TEMPLATE_REGISTRY = [
  {
    id: "minimal",
    name: "Minimal",
    description: "Clean, simple, and easy to read.",
    category: "Minimal",
    styles: {
      card: "bg-white text-slate-900 border border-slate-200 shadow-lg",
      name: "text-slate-900",
      label: "text-slate-500",
      value: "text-slate-800",
      accent: "bg-slate-900 text-white",
      metadata: "text-slate-400",
    },
  },
  {
    id: "professional",
    name: "Professional",
    description: "A dark, polished business style.",
    category: "Professional",
    styles: {
      card: "bg-slate-950 text-white border border-slate-800 shadow-xl",
      name: "text-white",
      label: "text-slate-400",
      value: "text-slate-100",
      accent: "bg-cyan-400 text-slate-950",
      metadata: "text-slate-400",
    },
  },
  {
    id: "creative",
    name: "Creative",
    description: "A bold, modern solid-colour design.",
    category: "Creative",
    styles: {
      card: "bg-indigo-700 text-white border border-indigo-500 shadow-xl",
      name: "text-white",
      label: "text-indigo-200",
      value: "text-white",
      accent: "bg-white text-indigo-800",
      metadata: "text-indigo-200",
    },
  },
];

export const getTemplateById = (id) =>
  TEMPLATE_REGISTRY.find((template) => template.id === id) ||
  TEMPLATE_REGISTRY[0];
