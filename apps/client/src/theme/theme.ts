// ערכת העיצוב של האתר: מראה כהה של מרכז שליטה, עם צבעים, גופנים, ריווח ופינות מעוגלות
import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  direction: 'ltr',

  palette: {
    mode: 'dark',
    primary: {
      main: '#00E5FF',
      contrastText: '#1A2421',
    },
    secondary: {
      main: '#C2B280',
    },
    background: {
      default: '#1A2421',
      paper: '#2B2D2F',
    },
    text: {
      primary: '#F2F4F3',
      secondary: '#B0B8B4',
    },
    divider: '#44494B',
    success: {
      main: '#4ADE80',
    },
    warning: {
      main: '#FBBF24',
    },
    error: {
      main: '#F87171',
    },
  },

  typography: {
    fontFamily: '"Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif',
    fontSize: 14,
    h1: {
      fontWeight: 700,
    },
    h2: {
      fontWeight: 700,
    },
    h3: {
      fontWeight: 600,
    },
    h4: {
      fontWeight: 600,
    },
    h5: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 600,
    },
    button: {
      fontWeight: 600,
      textTransform: 'none',
    },
  },

  shape: {
    borderRadius: 8,
  },

  spacing: 8,

  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
    },
    // מבטל את ההבהרה האוטומטית של משטחים במצב כהה, כדי שכולם יהיו באותו גוון
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderBottomColor: theme.palette.divider,
        }),
      },
    },
  },
});
