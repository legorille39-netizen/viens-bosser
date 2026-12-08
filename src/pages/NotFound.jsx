import { Link } from 'react-router-dom'
import { Compass, Home } from 'lucide-react'
import EmptyState from '../components/EmptyState'

export default function NotFound() {
  return (
    <div className="page-not-found">
      <EmptyState
        icon={Compass}
        title="Cette page n’existe pas"
        text="Le lien est peut-être cassé, ou la page a été déplacée. Reviens à l’accueil pour retrouver tes révisions."
        action={(
          <div className="button-row">
            <Link to="/" className="btn btn-primary">
              <Home size={18} /> Retour à l’accueil
            </Link>
            <Link to="/reviser" className="btn btn-ghost">Réviser</Link>
          </div>
        )}
      />
    </div>
  )
}
