import { NavLink, Route, Routes } from 'react-router-dom'
import { useSession } from '../lib/session'
import { Guard } from '../components/ui'
import Dashboard from './Dashboard'
import Members from './Members'
import { AdminEvents, EventDetail } from './Events'
import RewardsAdmin from './Rewards'
import Content from './Content'
import ModulesAdmin from './Modules'
import Settings from './Settings'

export default function Admin() {
  const { admin } = useSession()
  const links = [['/urus', 'Ringkasan'], ...(admin ? [['/urus/ahli', 'Ahli']] : []), ['/urus/program', 'Program'], ['/urus/ganjaran', 'Ganjaran'], ['/urus/modul', 'E-modul'],
    ['/urus/kandungan', 'Hebahan & kandungan'], ...(admin ? [['/urus/tetapan', 'Tetapan']] : [])]
  return (
    <div className="stack">
      <nav className="subnav" aria-label="Pengurusan">{links.map(([to, t]) => <NavLink key={to} to={to} end={to === '/urus'}>{t}</NavLink>)}</nav>
      <Routes>
        <Route index element={<Dashboard />} />
        <Route path="ahli" element={<Guard need="admin"><Members /></Guard>} />
        <Route path="program" element={<AdminEvents />} />
        <Route path="program/:id" element={<EventDetail />} />
        <Route path="ganjaran" element={<RewardsAdmin />} />
        <Route path="modul" element={<ModulesAdmin />} />
        <Route path="kandungan" element={<Content />} />
        <Route path="tetapan" element={<Guard need="admin"><Settings /></Guard>} />
      </Routes>
    </div>
  )
}
