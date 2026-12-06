import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Typography } from "@mui/material";

import CardRenderer from "./CardRenderer";
import { TEMPLATE_REGISTRY } from "./templateRegistry";
import {
  ensurePresetLayout,
  syncCustomTemplateFields,
} from "./templateSlice";
import { getCardSizeLabel } from "./cardSize";
import useVCardQR from "../generation/useVCardQR";

export default function LivePreview() {
  const dispatch = useDispatch();
  const selectedTemplateId = useSelector(
    (state) => state.templates.selectedTemplateId,
  );
  const customTemplates = useSelector(
    (state) => state.templates.customTemplates,
  );
  const presetLayouts = useSelector(
    (state) => state.templates.presetLayouts,
  );
  const { fields, qr } = useVCardQR();

  const selectedPreset = TEMPLATE_REGISTRY.find(
    (item) => item.id === selectedTemplateId,
  );
  const customTemplate = customTemplates.find(
    (item) => item.id === selectedTemplateId,
  );
  const presetLayout = presetLayouts.find(
    (item) => item.id === selectedTemplateId,
  );
  const template = customTemplate || presetLayout;

  const needsPresetLayout = Boolean(selectedPreset && !presetLayout);
  const hasSavedLayout = Boolean(customTemplate || presetLayout);

  useEffect(() => {
    if (needsPresetLayout) {
      dispatch(
        ensurePresetLayout({
          templateId: selectedTemplateId,
          fields,
        }),
      );
      return;
    }

    if (hasSavedLayout) {
      dispatch(
        syncCustomTemplateFields({
          templateId: selectedTemplateId,
          fields,
        }),
      );
    }
  }, [dispatch, selectedTemplateId, fields, needsPresetLayout, hasSavedLayout]);

  return (
    <section className="space-y-4">
      <div>
        <Typography variant="h5" fontWeight={600}>
          Business Card Preview
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Your complete card, including your contact fields and QR code.
        </Typography>
        {template && (
          <Typography variant="caption" color="text.secondary">
            {getCardSizeLabel(template.cardSize)}
          </Typography>
        )}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-slate-100 p-3 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        {template ? (
          <CardRenderer
            template={template}
            fields={fields}
            qrDataUrl={qr.dataUrl}
            qrLoading={qr.loading}
            mode="preview"
          />
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
            Preparing your card preview...
          </div>
        )}
      </div>
    </section>
  );
}
