import { NavLink } from 'react-router'
import Icon from '../../Ui/Icon/Icon'
import logo from '../../../assets/logo.svg'
import { navigationSections } from '../../../routes/navigation'
import './Sidebar.css'

export default function Sidebar({ open, lowStockCount = 0, onClose }) {
  return (
    <>
      <div
        className={`sidebar__scrim${open ? ' is-open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar${open ? ' is-open' : ''}`}>
        <div className="sidebar__brand">
          <img src={logo} alt="" className="sidebar__logo" width={34} height={34} />
          <div className="sidebar__brand-text">
            <span className="sidebar__product">SYRION</span>
            <span className="sidebar__module">Stock</span>
          </div>
          <button
            type="button"
            className="sidebar__close"
            onClick={onClose}
            aria-label="Fechar menu"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <nav className="sidebar__nav" aria-label="Navegação principal">
          {navigationSections.map((section) => (
            <div key={section.label} className="sidebar__section">
              <p className="sidebar__section-label">{section.label}</p>
              <ul className="sidebar__list">
                {section.items.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `sidebar__link${isActive ? ' is-active' : ''}`
                      }
                    >
                      <Icon name={item.icon} size={18} />
                      <span className="sidebar__link-label">{item.label}</span>
                      {item.badge === 'lowStock' && lowStockCount > 0 ? (
                        <span className="sidebar__badge">{lowStockCount}</span>
                      ) : null}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__environment">
            <span className="sidebar__environment-dot" aria-hidden="true" />
            <div>
              <p className="sidebar__environment-title">Backend conectado</p>
              <p className="sidebar__environment-text">Produtos via API do SYRION Stock</p>
            </div>
          </div>
          <p className="sidebar__legal">SYSNEX · Ecossistema SYRION</p>
        </div>
      </aside>
    </>
  )
}
