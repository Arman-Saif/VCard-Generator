import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { DragDropProvider } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";

import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from "@mui/material";

import { Plus, WandSparkles } from "lucide-react";

import { TEMPLATE_REGISTRY } from "../templates/templateRegistry";

import {
  addCanvasElement,
  createCustomTemplate,
  ensurePresetLayout,
  moveCanvasElement,
  removeCanvasElement,
  reorderCanvasElements,
  syncCustomTemplateFields,
  updateCanvasElement,
  updateCustomTemplate,
} from "../templates/templateSlice";

import ElementLibrary from "./ElementLibrary";
import DesignCanvas from "./DesignCanvas";
import PropertiesPanel from "./PropertiesPanel";

import useVCardQR from "../generation/useVCardQR";

function createLibraryElement(itemType, itemId, fields) {
  if (itemType === "field") {
    const field = fields.find((item) => item.id === itemId);

    if (!field) return null;

    return {
      kind: "field",
      fieldId: field.id,
      width: field.key === "fullName" ? 8 : 6,
    };
  }

  if (itemType !== "structure") return null;

  const definitions = {
    qr: {
      kind: "qr",
      width: 4,
      align: "center",
      padding: 4,
      borderEnabled: true,
      borderColor: "#CBD5E1",
      backgroundColor: "#FFFFFF",
    },

    box: {
      kind: "box",
      content: "Border / Box",
      width: 12,
      borderEnabled: true,
      padding: 12,
    },

    container: {
      kind: "container",
      content: "Div / Container",
      width: 12,
      borderEnabled: true,
      padding: 12,
    },

    paragraph: {
      kind: "paragraph",
      content: "Your text here",
      width: 12,
      padding: 4,
    },

    divider: {
      kind: "divider",
      width: 12,
      padding: 2,
    },

    spacer: {
      kind: "spacer",
      width: 12,
      height: 24,
    },
  };

  return definitions[itemId] || null;
}

export default function VisualBuilder() {
  const dispatch = useDispatch();

  const { fields, qr } = useVCardQR();

  const selectedTemplateId = useSelector(
    (state) => state.templates.selectedTemplateId,
  );

  const customTemplates = useSelector(
    (state) => state.templates.customTemplates,
  );

  const presetLayouts = useSelector((state) => state.templates.presetLayouts);

  const selectedPreset = TEMPLATE_REGISTRY.find(
    (item) => item.id === selectedTemplateId,
  );

  const customTemplate = customTemplates.find(
    (item) => item.id === selectedTemplateId,
  );

  const presetLayout = presetLayouts.find(
    (item) => item.id === selectedTemplateId,
  );

  // One active template model, whether built-in or custom.
  const template = customTemplate || presetLayout;

  const [selectedElementId, setSelectedElementId] = useState(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [templateName, setTemplateName] = useState("");

  const selectedElement = template?.elements.find(
    (element) => element.id === selectedElementId,
  );

  const selectedField =
    selectedElement?.kind === "field"
      ? fields.find((field) => field.id === selectedElement.fieldId)
      : null;

  // Create or synchronize the editable layout for the selected template.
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

  // Avoid selecting an element from the previous template.
  useEffect(() => {
    setSelectedElementId(null);
  }, [selectedTemplateId]);

  const handleCreateTemplate = () => {
    const cleanName = templateName.trim();

    if (!cleanName) return;

    dispatch(
      createCustomTemplate({
        name: cleanName,
        fields,
      }),
    );

    setSelectedElementId(null);
    setTemplateName("");
    setCreateDialogOpen(false);
  };

  // Handle drag-and-drop.
  const handleDragEnd = (event) => {
    if (event.canceled || !template) return;

    const { source, target } = event.operation;

    if (!source || !target) return;

    // Sorting existing elements.
    if (isSortable(source)) {
      const { initialIndex, index } = source;

      if (initialIndex !== index) {
        dispatch(
          reorderCanvasElements({
            templateId: selectedTemplateId,
            fromIndex: initialIndex,
            toIndex: index,
          }),
        );
      }

      return;
    }

    // Adding a new library element.
    const sourceId = String(source.id);

    if (!sourceId.startsWith("library:")) return;

    const [, itemType, ...idParts] = sourceId.split(":");
    const itemId = idParts.join(":");

    const newElement = createLibraryElement(itemType, itemId, fields);

    if (!newElement) return;

    // Insert beside the element where it was dropped.
    let insertIndex = template.elements.length;

    const targetId = String(target.id);

    const targetIndex = template.elements.findIndex(
      (item) => item.id === targetId,
    );

    if (targetIndex !== -1) {
      insertIndex = targetIndex;
    }

    const action = dispatch(
      addCanvasElement({
        templateId: selectedTemplateId,
        element: newElement,
        index: insertIndex,
      }),
    );

    setSelectedElementId(action.payload.element.id);
  };

  // Edit selected element.
  const handleUpdateElement = (changes) => {
    if (!template || !selectedElement) return;

    dispatch(
      updateCanvasElement({
        templateId: selectedTemplateId,
        elementId: selectedElement.id,
        changes,
      }),
    );
  };

  // Explicit movement action used by both toolbar and Properties Panel.
  const handleMoveElement = (elementId, direction) => {
    if (!template) return;

    dispatch(
      moveCanvasElement({
        templateId: selectedTemplateId,
        elementId,
        direction,
      }),
    );
  };

  const handleRemoveElement = (elementId) => {
    if (!template) return;

    dispatch(
      removeCanvasElement({
        templateId: selectedTemplateId,
        elementId,
      }),
    );

    setSelectedElementId((current) => (current === elementId ? null : current));
  };

  const handleTemplateUpdate = (changes) => {
    if (!template) return;

    dispatch(
      updateCustomTemplate({
        templateId: selectedTemplateId,
        changes,
      }),
    );
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <Typography variant="h5" fontWeight={600}>
            Edit Selected Template
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Arrange and customize the selected card directly.
          </Typography>
        </div>

        <Button
          variant="outlined"
          startIcon={<Plus size={17} />}
          onClick={() => setCreateDialogOpen(true)}
        >
          Create Another Template
        </Button>
      </div>

      {!template ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
          {selectedPreset ? (
            <Typography color="text.secondary">
              Preparing {selectedPreset.name} for editing...
            </Typography>
          ) : (
            <>
              <WandSparkles size={32} className="mx-auto mb-3 text-blue-500" />

              <Typography fontWeight={600}>
                Select a template to start designing.
              </Typography>
            </>
          )}
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
            <div>
              <Typography fontWeight={600}>{template.name}</Typography>

              <Typography variant="caption" color="text.secondary">
                {template.isCustom
                  ? "Your custom design"
                  : "Editing the built-in template directly"}
                {" · "}Changes are automatically saved.
              </Typography>
            </div>

            <Button
              size="small"
              color="inherit"
              onClick={() => setSelectedElementId(null)}
            >
              Card Settings
            </Button>
          </div>

          <DragDropProvider onDragEnd={handleDragEnd}>
            <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[240px_minmax(0,1fr)_280px]">
              {/* Element Library */}
              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                <ElementLibrary fields={fields} elements={template.elements} />
              </div>

              {/* Directly editable card */}
              <div className="min-w-0">
                <DesignCanvas
                  template={template}
                  fields={fields}
                  selectedElementId={selectedElementId}
                  onSelectElement={setSelectedElementId}
                  onMoveElement={handleMoveElement}
                  onRemoveElement={handleRemoveElement}
                  qrDataUrl={qr.dataUrl}
                  qrLoading={qr.loading}
                />
              </div>

              {/* Properties */}
              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                <PropertiesPanel
                  element={selectedElement}
                  template={template}
                  field={selectedField}
                  onUpdate={handleUpdateElement}
                  onMove={(direction) => {
                    if (selectedElement) {
                      handleMoveElement(selectedElement.id, direction);
                    }
                  }}
                  onRemove={() => {
                    if (selectedElement) {
                      handleRemoveElement(selectedElement.id);
                    }
                  }}
                  onTemplateUpdate={handleTemplateUpdate}
                />
              </div>
            </div>
          </DragDropProvider>
        </>
      )}

      {/* New custom template dialog */}
      <Dialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Create Custom Template</DialogTitle>

        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            size="small"
            margin="none"
            label="Template Name"
            placeholder="e.g. My Business Card"
            value={templateName}
            onChange={(event) => setTemplateName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                handleCreateTemplate();
              }
            }}
            sx={{ mt: 1 }}
          />

          <Typography
            variant="caption"
            color="text.secondary"
            className="mt-4 block"
          >
            Your registered contact fields and QR code will be placed on the new
            card.
          </Typography>
        </DialogContent>

        <DialogActions>
          <Button color="inherit" onClick={() => setCreateDialogOpen(false)}>
            Cancel
          </Button>

          <Button
            variant="contained"
            disabled={!templateName.trim()}
            onClick={handleCreateTemplate}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>
    </section>
  );
}
