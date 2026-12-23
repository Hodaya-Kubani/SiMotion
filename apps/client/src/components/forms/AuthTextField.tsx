// שדה קלט לטפסי ההתחברות וההרשמה: אייקון בצד, ובשדה סיסמה גם כפתור להצגה ולהסתרה
import { useState } from 'react';
import { Box, IconButton, InputAdornment, TextField, type TextFieldProps } from '@mui/material';
import LineIcon, { type LineIconName } from '../common/LineIcon';

type AuthTextFieldProps = Omit<TextFieldProps, 'size' | 'slotProps' | 'sx'> & {
  icon: LineIconName;
};

export default function AuthTextField({ icon, type, ...props }: AuthTextFieldProps) {
  const [isVisible, setIsVisible] = useState(false);
  const isPassword = type === 'password';

  return (
    <Box sx={{ position: 'relative' }}>
      <Box sx={{ position: 'absolute', left: 14, top: 12, color: 'text.secondary' }}>
        <LineIcon name={icon} />
      </Box>

      <TextField
        {...props}
        type={isPassword && isVisible ? 'text' : type}
        fullWidth
        sx={{
          // מפנה מקום לאייקון, גם בתוך השדה וגם לתווית כשהשדה ריק
          '& .MuiOutlinedInput-root': { minHeight: 44, bgcolor: 'rgba(255, 255, 255, 0.04)' },
          '& .MuiOutlinedInput-input': { pl: '44px', py: '10.5px' },
          '& .MuiInputLabel-root:not(.MuiInputLabel-shrink)': {
            transform: 'translate(44px, 10.5px) scale(1)',
          },
        }}
        slotProps={{
          input: {
            endAdornment: isPassword && (
              <InputAdornment position="end">
                <IconButton
                  edge="end"
                  aria-label={isVisible ? 'Hide password' : 'Show password'}
                  onClick={() => setIsVisible((current) => !current)}
                >
                  <LineIcon name={isVisible ? 'eyeOff' : 'eye'} />
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />
    </Box>
  );
}
