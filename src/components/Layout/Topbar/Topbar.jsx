import { useLocation } from 'react-router'
import Icon from '../../Ui/Icon/Icon'
import useAssistant from '../../../features/assistant/hooks/useAssistant'
import { pageTitles } from '../../../routes/navigation'
import './Topbar.css'

export default function Topbar({ onOpenMenu }) {
  const { pathname } = useLocation()
  const { openPanel } = useAssistant()
  const pageTitle = pageTitles[pathname] ?? 'SYRION Stock'

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button
          type="button"
          className="topbar__menu"
          onClick={onOpenMenu}
          aria-label="Abrir menu"
        >
          <Icon name="menu" size={20} />
        </button>
        <div className="topbar__titles">
          <p className="topbar__breadcrumb">SYRION Stock / {pageTitle}</p>
          <h1 className="topbar__title">{pageTitle}</h1>
        </div>
      </div>

      <div className="topbar__right">
        <button
          type="button"
          className="topbar__assistant"
          onClick={() => openPanel()}
          aria-label="Abrir SYRION Intelligence"
        >
          <Icon name="sparkles" size={16} />
          <span>SYRION Intelligence</span>
        </button>

        <button type="button" className="sy-icon-btn" aria-label="Notificações">
          <Icon name="bell" size={18} />
        </button>

        <div className="topbar__user">
          <span className="topbar__avatar" aria-hidden="true">
            RR
          </span>
          <div className="topbar__user-info">
            <p className="topbar__user-name">Richard Rodrigues</p>
            <p className="topbar__user-role">Criador do sistema</p>
          </div>
        </div>
      </div>
    </header>
  )
}
