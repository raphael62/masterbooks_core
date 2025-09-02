// web/src/layouts/ModuleLayout.tsx
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { modules, findModuleByPath } from '../config/modules';
import './module.css';

export default function ModuleLayout() {
  const { pathname } = useLocation();
  const mod = findModuleByPath(pathname);

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">MasterBooks Core</div>
        <nav className="modules">
          {modules.map(m => (
            <NavLink key={m.key} to={m.base} className={({isActive}) => 'toplink' + (isActive ? ' active' : '')}>
              {m.label}
            </NavLink>
          ))}
        </nav>
        <div className="right">
          <select defaultValue="Perfect Industries">
            <option>Perfect Industries</option>
          </select>
          <select defaultValue="HQ">
            <option>HQ</option>
          </select>
        </div>
      </header>

      <div className="content">
        <aside className="sidebar">
          <div className="side-title">{mod?.label ?? 'Module'}</div>
          <ul>
            {(mod?.menu ?? []).map(item => (
              <li key={item.path}>
                <NavLink to={item.path} end className={({isActive}) => (isActive ? 'sidelink active' : 'sidelink')}>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </aside>

        <main className="main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
