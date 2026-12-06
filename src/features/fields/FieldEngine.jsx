import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from "@mui/material";

import { Plus, RotateCcw } from "lucide-react";

import { addCustomField, resetFields } from "./fieldSlice";

import FieldItem from "./FieldItem";

export default function FieldEngine() {
  const dispatch = useDispatch();

  const fields = useSelector((state) => state.fields.fields);

  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [newFieldLabel, setNewFieldLabel] = useState("");

  const handleAddField = () => {
    const label = newFieldLabel.trim();

    if (!label) return;

    dispatch(
      addCustomField({
        label,
      }),
    );

    setNewFieldLabel("");
    setAddDialogOpen(false);
  };

  const handleCloseAddDialog = () => {
    setAddDialogOpen(false);
    setNewFieldLabel("");
  };

  const handleReset = () => {
    dispatch(resetFields());
    setResetDialogOpen(false);
  };

  return (
    <section className="mx-auto w-full max-w-4xl space-y-4">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <Typography variant="h5" className="font-semibold">
            Field Engine
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Manage your contact information and its visibility.
          </Typography>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outlined"
            color="inherit"
            size="small"
            startIcon={<RotateCcw size={16} />}
            onClick={() => setResetDialogOpen(true)}
          >
            Reset
          </Button>

          <Button
            variant="contained"
            size="small"
            startIcon={<Plus size={17} />}
            onClick={() => setAddDialogOpen(true)}
          >
            Add Field
          </Button>
        </div>
      </div>

      {/* Field count */}
      <Typography variant="caption" color="text.secondary">
        {fields.length} fields
      </Typography>

      {/* Field list */}
      <div className="space-y-3">
        {fields.map((field, index) => (
          <FieldItem
            key={field.id}
            field={field}
            index={index}
            total={fields.length}
          />
        ))}
      </div>

      {/* Add custom field dialog */}
      <Dialog
        open={addDialogOpen}
        onClose={handleCloseAddDialog}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Add Custom Field</DialogTitle>

        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            size="small"
            label="Field Name"
            placeholder="e.g. LinkedIn, Birthday, Notes"
            value={newFieldLabel}
            onChange={(event) => setNewFieldLabel(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                handleAddField();
              }
            }}
            sx={{ mt: 1 }}
          />

          <Typography
            variant="caption"
            color="text.secondary"
            className="mt-2 block"
          >
            You can select its vCard type after creating it.
          </Typography>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleCloseAddDialog} color="inherit">
            Cancel
          </Button>

          <Button
            onClick={handleAddField}
            variant="contained"
            disabled={!newFieldLabel.trim()}
          >
            Add Field
          </Button>
        </DialogActions>
      </Dialog>

      {/* Reset confirmation dialog */}
      <Dialog
        open={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Reset Fields?</DialogTitle>

        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            This will restore all default fields, clear their values, and remove
            all custom fields. This action cannot be undone.
          </Typography>
        </DialogContent>

        <DialogActions>
          <Button color="inherit" onClick={() => setResetDialogOpen(false)}>
            Cancel
          </Button>

          <Button color="error" variant="contained" onClick={handleReset}>
            Reset Fields
          </Button>
        </DialogActions>
      </Dialog>
    </section>
  );
}
