import { NavLink } from 'react-router-dom'
import { Brain, Layers, Plus, Sun, User } from 'lucide-react'
import { useApp } from '../state/AppContext'

function badgeLabel(count) {
  return count > 99 ? '99+' : String(count)
}

function NavItem({ to, icon: Icon, label, badge = 0 }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}`}
    >
      <span className="nav-icon-wrap">
        <Icon size={23} strokeWidth={2.1} />
        {badge > 0 && <span className="nav-badge">{badgeLabel(badge)}</span>}
      </span>
      <span className="nav-label">{label}</span>
    </NavLink>
  )
}

export default function BottomNav() {
  const { dueCount } = useApp()
  return (
    <nav className="bottom-nav" aria-label="Navigation principale">
      <NavItem to="/" icon={Sun} label="Aujourd’hui" />
      <NavItem to="/matieres" icon={Layers} label="Matières" />
      <NavLink
        to="/importer"
        className={({ isActive }) => `nav-import${isActive ? ' is-active' : ''}`}
        aria-label="Importer un cours"
      >
        <span className="nav-import-circle">
          <Plus size={30} strokeWidth={2.4} />
        </span>
        <span className="nav-import-label">Importer</span>
      </NavLink>
      <NavItem to="/reviser" icon={Brain} label="Réviser" badge={dueCount} />
      <NavItem to="/profil" icon={User} label="Profil" />
    </nav>
  )
}
