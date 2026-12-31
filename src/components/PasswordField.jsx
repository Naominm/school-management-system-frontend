import { forwardRef, useState } from 'react';
import { TextField, InputAdornment, IconButton } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

/** A password box with an eye button that shows or hides what was typed.
 *  Takes the same props as TextField. Always starts hidden. */
const PasswordField = forwardRef(function PasswordField({ InputProps, ...props }, ref) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      {...props}
      ref={ref}
      type={visible ? 'text' : 'password'}
      InputProps={{
        ...InputProps,
        endAdornment: (
          <InputAdornment position="end">
            {/* type="button" so it never submits the form; keeping the mouse
                press from taking focus leaves the cursor where it was. */}
            <IconButton
              type="button"
              edge="end"
              size="small"
              disabled={props.disabled}
              aria-label={visible ? 'Hide password' : 'Show password'}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setVisible((v) => !v)}
            >
              {visible ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
            </IconButton>
          </InputAdornment>
        ),
      }}
    />
  );
});

export default PasswordField;
