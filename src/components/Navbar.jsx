import { NavLink } from 'react-router-dom';

const links = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/log', label: 'Writing Log' },
  { to: '/calendar', label: 'Calendar' },
  { to: '/stats', label: 'Stats' },
  { to: '/settings', label: 'Settings' },
];

export default function Navbar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">DraftStreak</div>
      <nav>
        {links.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
