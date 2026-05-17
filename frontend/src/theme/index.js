import { createTheme } from '@mui/material/styles';

const getDesignTokens = () => ({
  palette: {
    mode: 'light',
    primary: {
      main: '#0f172a', // Deep Slate / Slate 900
      light: '#1e293b',
      dark: '#020617',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#a855f7', // Purple brand accent matching AutoSysDesign
      contrastText: '#ffffff',
    },
    error: {
      main: '#ef4444', // Soft red
    },
    warning: {
      main: '#f59e0b', // Soft amber
    },
    success: {
      main: '#10b981', // Soft green
    },
    background: {
      default: '#f8fafc', // Slate light background
      paper: '#ffffff',   // Clean pure white cards
    },
    text: {
      primary: '#0f172a', // Deep slate primary
      secondary: '#64748b', // Slate secondary muted
    },
    divider: '#e2e8f0', // Clean borders
  },
  typography: {
    fontFamily: '"Space Grotesk", "Inter", sans-serif',
    h1: { 
      fontSize: '56px',
      fontWeight: 800, 
      letterSpacing: '-0.5px',
      lineHeight: 1.1,
    },
    h2: { 
      fontSize: '28px',
      fontWeight: 800, 
      letterSpacing: '-0.5px',
      lineHeight: 1.2,
    },
    h3: { 
      fontSize: '24px',
      fontWeight: 800, 
      letterSpacing: '-0.5px',
    },
    h4: { 
      fontSize: '20px',
      fontWeight: 800, 
      letterSpacing: '-0.5px',
    },
    h5: { 
      fontSize: '18px',
      fontWeight: 800, 
      letterSpacing: '-0.5px',
    },
    h6: { 
      fontSize: '16px',
      fontWeight: 700, 
    },
    body1: {
      fontSize: '15px',
      fontWeight: 400,
      lineHeight: 1.6,
    },
    body2: {
      fontSize: '14px',
      fontWeight: 400,
    },
    button: { 
      fontFamily: '"JetBrains Mono", monospace',
      textTransform: 'none', 
      fontWeight: 700,
    },
  },
  shape: {
    borderRadius: 12, // Smooth, modern rounded corners matching AutoSysDesign
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '10px', // Matches 10px rounded buttons in AutoSysDesign code
          padding: '12px 20px',
          transition: 'all 0.2s ease',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          }
        },
        containedPrimary: {
          backgroundColor: '#0f172a',
          color: '#ffffff',
          '&:hover': {
            backgroundColor: '#1e293b',
          }
        },
        outlinedPrimary: {
          border: '1px solid #e2e8f0',
          color: '#334155',
          backgroundColor: '#ffffff',
          '&:hover': {
            backgroundColor: '#f8fafc',
            color: '#0f172a',
            borderColor: '#cbd5e1',
          }
        }
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: '#ffffff',
          border: '1px solid #e2e8f0',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
          transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05)',
            borderColor: '#cbd5e1',
          }
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: '12px',
          boxShadow: 'none',
        }
      }
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: '10px',
            backgroundColor: '#f8fafc',
            transition: 'all 0.2s ease',
            '& fieldset': {
              borderColor: '#e2e8f0',
            },
            '&:hover fieldset': {
              borderColor: '#cbd5e1',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#94a3b8',
              boxShadow: '0 0 0 3px rgba(148, 163, 184, 0.1)',
            },
          },
        },
      },
    },
  },
});

export const createAppTheme = () => createTheme(getDesignTokens());
