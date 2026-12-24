import { Analytics } from '@vercel/analytics/react'
import { useEffect } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { trackPageView } from '../lib/analytics'

/** Mounts app-wide services around every route. */
export function AppShell() {
  const { pathname } = useLocation()
  useEffect(trackPageView, [pathname])

  return (
    <>
      <Outlet />
      <ScrollRestoration />
      <Analytics />
    </>
  )
}
