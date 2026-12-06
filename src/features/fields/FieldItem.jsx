
import { useDispatch } from "react-redux";

import {
  Box,
  Chip,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";

import {
  ChevronDown,
  ChevronUp,
  Trash2,
} from "lucide-react";

import {
  CUSTOM_FIELD_TYPES,
  updateField,
  updateFieldValue,
  moveField,
  deleteCustomField,
} from "./fieldSlice";

import FieldVisibility from "./FieldVisibility";

export default function FieldItem({ field, index, total }) {
  const dispatch = useDispatch();

  const typeLabelId = `field-type-label-${field.id}`;

  const handleLabelChange = (event) => {
    dispatch(
      updateField({
        id: field.id,
        changes: {
          label: event.target.value,
        },
      })
    );
  };

  const capitalizeNameWords = (value) =>
    value.replace(/(^|\s)([a-z])/g, (_, space, letter) =>
      `${space}${letter.toUpperCase()}`,
    );

  const handleValueChange = (event) => {
    const value = event.target.value;

    dispatch(
      updateFieldValue({
        id: field.id,
        value: field.key === "fullName"
          ? capitalizeNameWords(value)
          : value,
      })
    );
  };

  const handleTypeChange = (event) => {
    dispatch(
      updateField({
        id: field.id,
        changes: {
          fieldType: event.target.value,
        },
      })
    );
  };

  const handleMove = (direction) => {
    dispatch(
      moveField({
        id: field.id,
        direction,
      })
    );
  };

  const handleDelete = () => {
    dispatch(deleteCustomField(field.id));
  };

  return (
    <Paper
      variant="outlined"
      className="rounded-xl p-3 sm:p-4"
    >
      {/* Field heading and actions */}
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Typography
            variant="subtitle2"
            className="truncate font-semibold"
          >
            {field.label || "Untitled Field"}
          </Typography>

          {field.isCustom && (
            <Chip
              label="Custom"
              size="small"
              variant="outlined"
              color="primary"
            />
          )}
        </div>

        <div className="flex shrink-0 items-center">
          <Tooltip title="Move up">
            <span>
              <IconButton
                size="small"
                disabled={index === 0}
                onClick={() => handleMove(-1)}
                aria-label="Move field up"
              >
                <ChevronUp size={18} />
              </IconButton>
            </span>
          </Tooltip>

          <Tooltip title="Move down">
            <span>
              <IconButton
                size="small"
                disabled={index === total - 1}
                onClick={() => handleMove(1)}
                aria-label="Move field down"
              >
                <ChevronDown size={18} />
              </IconButton>
            </span>
          </Tooltip>

          {field.isCustom && (
            <Tooltip title="Delete field">
              <IconButton
                size="small"
                color="error"
                onClick={handleDelete}
                aria-label="Delete custom field"
              >
                <Trash2 size={17} />
              </IconButton>
            </Tooltip>
          )}
        </div>
      </div>

      {/* Field name and value */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "1fr 1fr",
          },
          gap: 2,
        }}
      >
        <TextField
          fullWidth
          size="small"
          label="Field"
          value={field.label}
          onChange={handleLabelChange}
          slotProps={{
            readOnly: !field.isCustom,
          }}
        />

        <TextField
          fullWidth
          size="small"
          label="Value"
          placeholder={`Enter ${field.label.toLowerCase()}`}
          value={field.value}
          onChange={handleValueChange}
        />
      </Box>

      {/* Only custom fields can select a type */}
      {field.isCustom && (
        <div className="mt-3">
          <FormControl fullWidth size="small">
            <InputLabel id={typeLabelId}>
              Type
            </InputLabel>

            <Select
              labelId={typeLabelId}
              id={`field-type-${field.id}`}
              value={field.fieldType || "text"}
              label="Type"
              onChange={handleTypeChange}
            >
              {CUSTOM_FIELD_TYPES.map((type) => (
                <MenuItem
                  key={type.value}
                  value={type.value}
                >
                  {type.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </div>
      )}

      <div className="my-3 border-t border-gray-200 dark:border-gray-700" />

      {/* Card and QR visibility */}
      <FieldVisibility field={field} />
    </Paper>
  );
}
