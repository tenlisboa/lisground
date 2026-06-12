import { NavItem } from './NavItem';
import { Logo } from './Logo';
import { FunctionIcon, SunIcon, MoonIcon } from '../../shared/icons';
import { useFunctionStore } from '../../features/functions/stores/functionStore';

export function Sidebar() {
  const { theme, toggleTheme } = useFunctionStore();

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-full w-sidebar flex-col border-r border-border bg-surface">
      <div className="flex h-16 items-center justify-center border-b border-border">
        <Logo />
      </div>
      
      <nav className="flex flex-1 flex-col items-center gap-2 py-4">
        <NavItem to="/" icon={<FunctionIcon />} label="Playground" />
      </nav>
      
      <div className="flex flex-col items-center gap-2 border-t border-border py-4">
        <button
          onClick={toggleTheme}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-hover hover:text-text"
          title={theme === 'dark' ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
        >
          {theme === 'dark' ? <SunIcon size={20} /> : <MoonIcon size={20} />}
        </button>
      </div>
    </aside>
  );
}

