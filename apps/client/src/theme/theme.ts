// ערכת העיצוב של האתר: מראה כהה של מרכז שליטה, עם צבעים, גופנים, ריווח ופינות מעוגלות
import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  direction: 'ltr',

  palette: {
    mode: 'dark',
    primary: {
      main: '#2DD4BF',
      contrastText: '#06201D',
    },
    secondary: {
      main: '#8AB4F8',
    },
    background: {
      default: '#0B1420',
      paper: '#121E2D',
    },
    text: {
      primary: '#E6EDF5',
      secondary: '#9AABBF',
    },
    divider: '#24344A',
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
  },
});
