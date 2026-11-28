import { useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { t } from '../lib/i18n.js'
import Icon from './Icon.jsx'
import Elapsed from './Elapsed.jsx'
import { useConnectionTrouble } from './SyncBanner.jsx'
import { retapTab } from '../lib/scroll-top.js'

// Module scope, not TabBar's render body. Declared inside it, `Tab` was a new function on every
// render, so React saw a different component type each time and threw the button away and built a
// fresh one — on a bar that is fixed on screen, and once a second for the whole of a rest. The
// state it took with it is the DOM node itself: focus, the :active tint, any in-flight transition.
function Tab({ active, icon, label, onClick, dot, tour }) {
  return (
    <button className={active ? 'on' : ''} onClick={onClick} data-tour={tour} aria-label={dot ? label + ', ' + t('Connection problem') : undefined}>
      <span className="tab-ic"><Icon name={icon} />{dot && <span className="tab-dot" aria-hidden="true" />}</span><span>{label}</span>
    </button>
  )
}

// How long a press on Start is held before it opens the picker instead (#930).
export const START_HOLD_MS = 450

// onStart and onPick are kept for the callers and tests; the Workout tab now opens its own screen.
export default function TabBar() {
  const nav = useNavigate()
  const loc = useLocation()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const isGuest = useStore(s => s.isGuest())
  // With the connection banner switched off, a sync problem shows as a dot on Home, the tab
  // Settings lives under (#369, #330).
  const trouble = useConnectionTrouble()
  if (!user && !isGuest) return null
  const cur = loc.pathname.split('/')[1] || 'home'
  // Físico: five tabs, Hevy's order of ideas. A screen without a tab of its own lights the tab it
  // is opened from: the plan, the library and the live workout belong to Workout, the history to
  // Profile, the trainer and the AI coach to Coach.
  const PARENT = {
    plan: 'training', library: 'training', workout: 'training', muscles: 'stats', evolution: 'stats',
    'structural-balance': 'stats', tools: 'stats', 'progress-photos': 'stats', measurements: 'profile',
    history: 'profile', settings: 'profile', checkin: 'home', trainer: 'team', coach: 'team',
  }
  const on = k => cur === k || PARENT[cur] === k

  // Root tabs are peers, not another level to unwind with Android Back. The tab you are already
  // on takes you to the top of its page instead (lib/scroll-top.js).
  const switchTab = path => {
    if (loc.pathname !== path || loc.search) nav(path, { replace: true })
    else retapTab(path)
  }
  const running = !!S.active && cur !== 'workout' && !S.active.editingWorkoutId && !S.active.backfill && S.active.start > 0
  const training = () => (S.active && cur !== 'workout' ? nav('/workout') : switchTab('/training'))

  return (
    <nav id="tabbar">
      <Tab active={on('home')} icon="house" label={t('Home')} dot={trouble} onClick={() => switchTab('/home')} tour="tab-home" />
      <Tab active={on('stats')} icon="chart" label={t('Progress')} onClick={() => switchTab('/stats')} tour="tab-stats" />
      <button data-tour="start" className={'start' + (S.active ? ' rec' : '') + (on('training') ? ' on' : '')} onClick={training}
        aria-label={running ? t('Resume') : undefined}>
        <span className="cir"><Icon name={S.active ? 'play' : 'dumbbell'} /></span>
        {running ? <span className="tab-time"><Elapsed start={S.active.start} pausedAt={S.active.pausedAt} /></span>
          : <span>{t('Workout')}</span>}
      </button>
      <Tab active={on('profile')} icon="personCircle" label={t('Profile')} onClick={() => switchTab('/profile')} tour="tab-profile" />
      <Tab active={on('team')} icon="chat" label={t('Coach')} onClick={() => switchTab('/team')} tour="tab-team" />
    </nav>
  )
}
