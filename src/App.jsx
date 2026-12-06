import { Typography } from "@mui/material";

import FieldEngine from "./features/fields/FieldEngine";

import TemplateSelector from "./features/templates/TemplateSelector";
import LivePreview from "./features/templates/LivePreview";

import VisualBuilder from "./features/visualBuilder/VisualBuilder";

import GenerationPanel from "./features/generation/GenerationPanel";

export default function App() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950 sm:px-8">
      <div className="mx-auto max-w-7xl space-y-10">
        <header>
          <Typography variant="h4" fontWeight={700}>
            Smart vCard Generator
          </Typography>

          <Typography color="text.secondary">
            Create, customize, and share your digital business card.
          </Typography>
        </header>

        {/* Contact information management */}
        <section id="field-engine">
          <FieldEngine />
        </section>

        <div className="border-t border-slate-200 dark:border-slate-800" />

        {/* Ready-made and custom template selection */}
        <section id="templates">
          <TemplateSelector />
        </section>

        {/* Built-in template preview.
            Hidden automatically when a custom template is selected. */}
        <LivePreview />

        <div className="border-t border-slate-200 dark:border-slate-800" />

        {/* Custom drag-and-drop builder */}
        <section id="visual-builder">
          <VisualBuilder />
        </section>

        <div className="border-t border-slate-200 dark:border-slate-800" />

        {/* VCF and QR downloads */}
        <section id="generation">
          <GenerationPanel />
        </section>
      </div>
    </main>
  );
}
