import { Toaster as HotToaster } from 'react-hot-toast';
import { useTheme } from '../../context/ThemeContext';

/**
 * react-hot-toast Toaster synchronized with ShopNest's Warm Alabaster
 * light theme and Neutral Obsidian dark theme.
 */
export function Toaster() {
  const { isDark } = useTheme();

  return (
    <HotToaster
      position="top-center"
      gutter={10}
      containerStyle={{
        top: 76,
      }}
      toastOptions={{
        duration: 2400,
        style: {
          background: isDark ? '#121215' : '#fcfbf8',
          color: isDark ? '#e4e4e7' : '#1c1917',
          border: isDark
            ? '1px solid rgba(255, 255, 255, 0.12)'
            : '1px solid #e5e1d8',
          borderRadius: '9999px',
          padding: '8px 14px',
          fontSize: '0.8125rem',
          fontWeight: 500,
          maxWidth: '340px',
          boxShadow: isDark
            ? '0 12px 28px -10px rgba(0, 0, 0, 0.65)'
            : '0 12px 28px -10px rgba(28, 25, 23, 0.14)',
        },
        success: {
          iconTheme: {
            primary: '#10b981',
            secondary: isDark ? '#121215' : '#fcfbf8',
          },
        },
        error: {
          iconTheme: {
            primary: '#f43f5e',
            secondary: isDark ? '#121215' : '#fcfbf8',
          },
        },
      }}
    />
  );
}
