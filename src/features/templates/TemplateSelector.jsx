import { useDispatch, useSelector } from "react-redux";

import { Button, Card, CardContent, Typography } from "@mui/material";

import { TEMPLATE_REGISTRY } from "./templateRegistry";

import { selectTemplate, deleteCustomTemplate } from "./templateSlice";

import { Trash2 } from "lucide-react";

export default function TemplateSelector() {
  const dispatch = useDispatch();

  const selectedTemplateId = useSelector(
    (state) => state.templates.selectedTemplateId,
  );

  const customTemplates = useSelector(
    (state) => state.templates.customTemplates,
  );

  const allTemplates = [
    ...TEMPLATE_REGISTRY.map((template) => ({
      ...template,
      isCustom: false,
    })),

    ...customTemplates.map((template) => ({
      ...template,
      isCustom: true,
      description: "Your custom card design",
    })),
  ];

  return (
    <section className="space-y-4">
      <div>
        <Typography variant="h5" fontWeight={600}>
          Templates
        </Typography>

        <Typography variant="body2" color="text.secondary">
          Choose a ready-made design or open one of your own.
        </Typography>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {allTemplates.map((template) => {
          const selected = selectedTemplateId === template.id;

          return (
            <Card
              key={template.id}
              variant="outlined"
              className={`
                overflow-hidden rounded-xl transition
                ${
                  selected
                    ? "border-2 border-blue-600"
                    : "border border-slate-200"
                }
              `}
            >
              <CardContent className="space-y-3">
                <div
                  className={`
                    flex h-24 items-center justify-center
                    overflow-hidden rounded-lg
                    ${
                      template.isCustom
                        ? "border border-dashed border-blue-300 bg-slate-50 dark:bg-slate-900"
                        : "bg-slate-100 dark:bg-slate-900"
                    }
                  `}
                >
                  {template.isCustom ? (
                    <div
                      className="w-4/5 rounded-md border p-3 text-center shadow-sm"
                      style={{
                        backgroundColor: template.backgroundColor || "#FFFFFF",
                        color: template.textColor || "#172033",
                      }}
                    >
                      <p className="truncate text-xs font-bold">
                        {template.name}
                      </p>

                      <p className="mt-1 text-[9px] opacity-60">Custom Card</p>
                    </div>
                  ) : (
                    <div
                      className={`w-4/5 rounded-md p-3 ${template.styles.card}`}
                    >
                      <div
                        className={`mb-2 h-2 w-20 rounded ${
                          template.styles.samplePrimary || "bg-slate-400"
                        }`}
                      />

                      <div
                        className={`h-1.5 w-28 rounded ${
                          template.styles.sampleSecondary || "bg-slate-300"
                        }`}
                      />
                    </div>
                  )}
                </div>

                <div>
                  <Typography fontWeight={600}>{template.name}</Typography>

                  <Typography variant="caption" color="text.secondary">
                    {template.description}
                  </Typography>
                </div>

                <div className="flex gap-2">
                  <Button
                    fullWidth
                    size="small"
                    variant={selected ? "contained" : "outlined"}
                    onClick={() => dispatch(selectTemplate(template.id))}
                  >
                    {selected
                      ? "Selected"
                      : template.isCustom
                        ? "Open Builder"
                        : "Use Template"}
                  </Button>

                  {template.isCustom && (
                    <Button
                      size="small"
                      color="error"
                      variant="outlined"
                      aria-label={`Delete ${template.name}`}
                      onClick={() =>
                        dispatch(deleteCustomTemplate(template.id))
                      }
                    >
                      <Trash2 size={16} />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
