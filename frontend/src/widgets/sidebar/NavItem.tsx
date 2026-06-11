import { Link, useLocation } from 'react-router-dom';
import { ReactNode } from 'react';

interface NavItemProps {
  to: string;
  icon: ReactNode;
  label: string;
}

export function NavItem({ to, icon, label }: NavItemProps) {
  const location = useLocation();
  const isActive = location.pathname === to || location.pathname.startsWith(`${to}/`);

  return (
    <Link
      to={to}
      className={`group flex h-10 w-10 items-center justify-center rounded-lg transition-colors ${
        isActive
          ? 'bg-accent text-bg'
          : 'text-text-muted hover:bg-surface-hover hover:text-text'
      }`}
      title={label}
    >
      {icon}
    </Link>
  );
}
