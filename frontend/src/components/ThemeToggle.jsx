import { Moon, Sun } from 'lucide-react';
import useTheme from '../context/useTheme';

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const nextTheme = theme === 'light' ? 'dark' : 'light';

  return (
    <button
      type="button"
      className="icon-button theme-toggle"
      onClick={toggleTheme}
      aria-label={`Switch to ${nextTheme} mode`}
      title={`Switch to ${nextTheme} mode`}
    >
      {theme === 'light' ? <Sun size={18} /> : <Moon size={18} />}
      <span className="icon-button__label">{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
    </button>
  );
}

export default ThemeToggle;
