const THEME_STORAGE_KEY = 'skillzvilleTheme';

export function initializeThemeToggle(): void {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  if (savedTheme === 'dark') {
    document.body.classList.add('darkMode');
  }

  const navigationLinksGroup = document.querySelector<HTMLElement>('.navLinksGroup');
  if (!navigationLinksGroup || document.getElementById('navThemeToggle')) {
    return;
  }

  const themeToggleButton = document.createElement('button');
  themeToggleButton.id = 'navThemeToggle';
  themeToggleButton.type = 'button';
  themeToggleButton.className = 'themeToggleButton';
  themeToggleButton.setAttribute('aria-label', 'Toggle dark mode');
  themeToggleButton.textContent = document.body.classList.contains('darkMode')
    ? '☀ Light'
    : '☾ Dark';

  themeToggleButton.addEventListener('click', () => {
    const isDarkModeEnabled = document.body.classList.toggle('darkMode');
    localStorage.setItem(THEME_STORAGE_KEY, isDarkModeEnabled ? 'dark' : 'light');
    themeToggleButton.textContent = isDarkModeEnabled ? '☀ Light' : '☾ Dark';
  });

  navigationLinksGroup.appendChild(themeToggleButton);
}