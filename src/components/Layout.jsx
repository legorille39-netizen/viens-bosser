import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { AlertTriangle, CloudOff, Loader2 } from 'lucide-react'
import { useApp } from '../state/AppContext'
import { dateKey } from '../lib/utils'
import BottomNav from './BottomNav'
import Onboarding from './Onboarding'
import ToastViewport from './ToastViewport'

const APP_ICON = `${import.meta.env.BASE_URL}icons/icon-192.png`

function SplashScreen() {
  return (
    <div className="splash-screen">
      <div className="brand-mark brand-mark-large"><span>VB</span></div>
      <h1>Viens bosser</h1>
      <p>On prépare ta mémoire…</p>
      <Loader2 size={22} className="spin" />
    </div>
  )
}

export default function Layout() {
  const {
    loading,
    loadError,
    isOnline,
    settings,
    dueCount,
  } = useApp()

  useEffect(() => {
    if (!settings.notifications || !dueCount) return
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
    const localStorageKey = 'viens-bosser-reminder'
    const today = dateKey()
    if (localStorage.getItem(localStorageKey) === today) return
    const timer = window.setTimeout(async () => {
      try {
        const title = 'Viens bosser'
        const options = {
          body: `${dueCount} carte${dueCount > 1 ? 's' : ''} t’attende${dueCount > 1 ? 'nt' : ''} pour aujourd’hui.`,
          icon: APP_ICON,
          badge: APP_ICON,
          tag: 'revision-du-jour',
        }
        if ('serviceWorker' in navigator) {
          const registration = await navigator.serviceWorker.getRegistration()
          if (registration) {
            await registration.showNotification(title, options)
          } else {
            new Notification(title, options)
          }
        } else {
          new Notification(title, options)
        }
        localStorage.setItem(localStorageKey, today)
      } catch {
        // Les notifications ne sont jamais bloquantes.
      }
    }, 4000)
    return () => window.clearTimeout(timer)
  }, [settings.notifications, dueCount])

  if (loading) return <SplashScreen />

  return (
    <div className="app-shell">
      {!isOnline && (
        <div className="offline-banner" role="status">
          <CloudOff size={17} /> Hors ligne — tes données restent disponibles.
        </div>
      )}
      {loadError && (
        <div className="error-banner" role="alert">
          <AlertTriangle size={17} /> {loadError}
        </div>
      )}
      <main className="page">
        <Outlet />
      </main>
      <BottomNav />
      <ToastViewport />
      <Onboarding />
    </div>
  )
}
