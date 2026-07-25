import React, { createContext, useContext, useMemo } from 'react';
import { createTheme, ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

type ThemeMode = 'light' | 'dark';

interface ThemeContextType {
  mode: ThemeMode;
  toggleMode: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  mode: 'light',
  toggleMode: () => {},
});

export function useThemeMode() {
  return useContext(ThemeContext);
}

export const BRAND = {
  orange: '#F36B3A',
  orangeDark: '#E45826',
  charcoal: '#2D2D2D',
  lightGray: '#F5F6F8',
};

export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = React.useState<ThemeMode>(() => {
    return (localStorage.getItem('theme_mode') as ThemeMode) || 'light';
  });

  const toggleMode = React.useCallback(() => {
    setMode((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem('theme_mode', next);
      return next;
    });
  }, []);

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: {
            main: BRAND.orange,
            light: '#F5855E',
            dark: BRAND.orangeDark,
          },
          secondary: {
            main: BRAND.orangeDark,
          },
          background: {
            default: mode === 'light' ? BRAND.lightGray : '#121212',
            paper: mode === 'light' ? '#ffffff' : '#1e1e1e',
          },
          text: {
            primary: BRAND.charcoal,
          },
        },
        typography: {
          fontFamily: '"Poppins", "Inter", "Roboto", "Helvetica", "Arial", sans-serif',
          h4: { fontWeight: 600 },
          h5: { fontWeight: 600 },
          h6: { fontWeight: 600 },
        },
        shape: {
          borderRadius: 14,
        },
        components: {
          MuiCard: {
            styleOverrides: {
              root: {
                borderRadius: 16,
                boxShadow: mode === 'light'
                  ? '0 1px 3px rgba(0,0,0,0.04), 0 6px 16px rgba(0,0,0,0.06)'
                  : '0 1px 3px rgba(0,0,0,0.3)',
                border: mode === 'light' ? '1px solid rgba(0,0,0,0.04)' : 'none',
              },
            },
          },
          MuiPaper: {
            styleOverrides: {
              root: {
                borderRadius: 16,
              },
            },
          },
          MuiTableCell: {
            styleOverrides: {
              head: {
                fontWeight: 600,
                backgroundColor: mode === 'light' ? '#f8f9fa' : '#2d2d2d',
              },
            },
          },
          MuiTextField: {
            styleOverrides: {
              root: {
                '& .MuiOutlinedInput-root': {
                  borderRadius: 12,
                  height: 48,
                  '&.Mui-focused fieldset': {
                    borderColor: BRAND.orange,
                    borderWidth: 2,
                  },
                },
              },
            },
          },
          MuiButton: {
            styleOverrides: {
              root: {
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: 12,
                padding: '10px 24px',
                fontSize: '0.95rem',
                boxShadow: 'none',
                '&:hover': {
                  boxShadow: 'none',
                },
              },
              contained: {
                boxShadow: '0 2px 8px rgba(243, 107, 58, 0.25)',
                '&:hover': {
                  boxShadow: '0 4px 12px rgba(243, 107, 58, 0.35)',
                },
              },
            },
          },
        },
      }),
    [mode],
  );

  return (
    <ThemeContext.Provider value={{ mode, toggleMode }}>
      <MuiThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
}
