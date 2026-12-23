// שדה קלט לטפסי ההתחברות וההרשמה: תווית מעל השדה, אייקון בצד, ובשדה סיסמה גם כפתור להצגה ולהסתרה
import { useState } from 'react';
import { IconButton, InputAdornment, TextField, type TextFieldProps } from '@mui/material';
import LineIcon, { type LineIconName } from '../../graphics/LineIcon';

type AuthTextFieldProps = Omit<TextFieldProps, 'size' | 'slotProps' | 'sx'> & {
  icon: LineIconName;
};

export default function AuthTextField({ icon, type, ...props }: AuthTextFieldProps) {
  const [isVisible, setIsVisible] = useState(false);
  const isPassword = type === 'password';

  return (
    <TextField
      {...props}
      type={isPassword && isVisible ? 'text' : type}
      fullWidth
      sx={{
        // מציב את התווית מעל השדה, במקום על המסגרת שלו
        '& .MuiInputLabel-root': {
          position: 'static',
          transform: 'none',
          mb: 1,
          fontSize: 13,
          fontWeight: 500,
          lineHeight: 1.4,
          '&, &.Mui-focused': { color: '#EEF8FA' },
          '&.Mui-error': { color: 'error.main' },
        },
        '& .MuiOutlinedInput-notchedOutline': {
          top: 0,
          borderColor: '#355560',
          '& legend': { display: 'none' },
        },
        '& .MuiOutlinedInput-root': {
          height: 48,
          borderRadius: '10px',
          bgcolor: 'rgba(3, 10, 14, 0.75)',
          fontSize: 14,
          '&.Mui-focused:not(.Mui-error)': {
            boxShadow: '0 0 0 3px rgba(0, 229, 255, 0.22), 0 0 24px rgba(0, 229, 255, 0.25)',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderWidth: 1 },
        },
        // שומר על הרקע הכהה גם כשהדפדפן ממלא פרטים שמורים
        '& .MuiOutlinedInput-input:-webkit-autofill': {
          WebkitBoxShadow: '0 0 0 100px #050D11 inset',
          WebkitTextFillColor: '#EEF8FA',
          caretColor: '#EEF8FA',
          borderRadius: 0,
        },
        '& .MuiFormHelperText-root': { mx: 0 },
      }}
      slotProps={{
        inputLabel: { shrink: true },
        input: {
          startAdornment: (
            <InputAdornment position="start" sx={{ color: '#8199A1' }}>
              <LineIcon name={icon} />
            </InputAdornment>
          ),
          endAdornment: isPassword && (
            <InputAdornment position="end">
              <IconButton
                edge="end"
                aria-label={isVisible ? 'Hide password' : 'Show password'}
                onClick={() => setIsVisible((current) => !current)}
                sx={{
                  width: 40,
                  height: 40,
                  '&.Mui-focusVisible': { outline: '2px solid #FFFFFF', outlineOffset: '-2px' },
                }}
              >
                <LineIcon name={isVisible ? 'eyeOff' : 'eye'} />
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
}
