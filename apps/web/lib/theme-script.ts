/**
 * Generate the theme initialization script content
 * This is a pure function that returns the script string
 * The script reads from localStorage and applies the theme before React hydration
 *
 * Security Note: This script only uses hardcoded values and localStorage data
 * that the user controls. The storageKey is validated to be alphanumeric with hyphens.
 */
export function getThemeScript(storageKey: string = 'fern-theme'): string {
  // Sanitize storageKey to only allow safe characters
  const safeStorageKey = storageKey.replace(/[^a-zA-Z0-9-_]/g, '');

  return `
    (function() {
      try {
        var stored = localStorage.getItem('${safeStorageKey}');
        var theme = 'dark';

        if (stored) {
          var parsed = JSON.parse(stored);
          if (parsed && parsed.state && parsed.state.theme) {
            theme = parsed.state.theme;
          }
        }

        if (theme === 'system') {
          theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }

        document.documentElement.setAttribute('data-theme', theme);
        document.documentElement.classList.add(theme);
        document.documentElement.style.colorScheme = theme;
      } catch (e) {
        document.documentElement.setAttribute('data-theme', 'dark');
        document.documentElement.classList.add('dark');
        document.documentElement.style.colorScheme = 'dark';
      }
    })();
  `.trim();
}
