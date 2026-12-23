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
          mb: 0.5,
          fontSize: 13,
          fontWeight: 600,
          lineHeight: 1.4,
          '&, &.Mui-focused': { color: 'text.primary' },
          '&.Mui-error': { color: 'error.main' },
        },
        // משאיר מהמסגרת רק קו תחתון
        '& .MuiOutlinedInput-root': {
          height: 'var(--auth-field-height, 46px)',
          pl: '2px',
          pr: 0,
          borderRadius: 0,
          fontSize: 16,
          '& .MuiOutlinedInput-notchedOutline, &.Mui-focused .MuiOutlinedInput-notchedOutline': {
            top: 0,
            borderWidth: '0 0 2px',
            '& legend': { display: 'none' },
          },
          '&:not(.Mui-focused, .Mui-error) .MuiOutlinedInput-notchedOutline': {
            borderColor: '#8B8F7E',
          },
          '&.Mui-focused:not(.Mui-error)': { boxShadow: '0 2px 0 #00E5FF' },
          '&.Mui-focused.Mui-error': { boxShadow: '0 2px 0 #F87171' },
        },
        // שומר על צבע הכרטיס גם כשהדפדפן ממלא פרטים שמורים
        '& .MuiOutlinedInput-input:-webkit-autofill': {
          WebkitBoxShadow: '0 0 0 100px #2B2D2F inset',
          WebkitTextFillColor: '#F2F4F3',
          caretColor: '#F2F4F3',
          borderRadius: 0,
        },
        '& .MuiFormHelperText-root': { mx: 0 },
      }}
      slotProps={{
        inputLabel: { shrink: true },
        input: {
          startAdornment: (
            <InputAdornment position="start" sx={{ color: 'text.secondary' }}>
              <LineIcon name={icon} />
            </InputAdornment>
          ),
          endAdornment: isPassword && (
            <InputAdornment position="end">
              <IconButton
                aria-label={isVisible ? 'Hide password' : 'Show password'}
                onClick={() => setIsVisible((current) => !current)}
                sx={{
                  width: 40,
                  height: 'min(40px, var(--auth-field-height, 46px))',
                  borderRadius: 0,
                  '&.Mui-focusVisible': { outline: '2px solid #00E5FF', outlineOffset: '-2px' },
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
