import { createTheme } from '@mantine/core';

/**
 * Shared Mantine theme used by both the app and Storybook.
 * Customize colors, fonts, spacing, etc. here.
 */
export const theme = createTheme({
  primaryColor: 'blue',
  fontFamily:
    '-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif',
});
