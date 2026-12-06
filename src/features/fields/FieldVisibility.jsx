import { useDispatch } from "react-redux";
import { FormControlLabel, Switch, Typography } from "@mui/material";

import { setFieldVisibility } from "./fieldSlice";

export default function FieldVisibility({ field }) {
  const dispatch = useDispatch();

  const handleVisibilityChange = (key, value) => {
    dispatch(
      setFieldVisibility({
        id: field.id,
        key,
        value,
      }),
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
      <Typography
        variant="caption"
        color="text.secondary"
        className="font-medium"
      >
        SHOW IN
      </Typography>

      <FormControlLabel
        label="Card"
        control={
          <Switch
            size="small"
            checked={field.showInCard}
            disabled={!field.showInQR}
            onChange={(event) =>
              handleVisibilityChange("showInCard", event.target.checked)
            }
          />
        }
      />

      <FormControlLabel
        label="QR"
        control={
          <Switch
            size="small"
            checked={field.showInQR}
            disabled={!field.showInCard}
            onChange={(event) =>
              handleVisibilityChange("showInQR", event.target.checked)
            }
          />
        }
      />
    </div>
  );
}
