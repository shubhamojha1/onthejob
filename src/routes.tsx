import type { RouteRecord } from 'vite-react-ssg'
import tableRows from './generated/incidents-table.json'
import { FAILURE_CLASS_KEYS } from '../content/taxonomy'
import { AppShell } from './components/AppShell'

export const routes: RouteRecord[] = [
  {
    path: '/',
    Component: AppShell,
    children: [
      {
        index: true,
        lazy: () => import('./pages/index'),
      },
      {
        path: 'interview',
        lazy: () => import('./pages/interview'),
      },
      {
        path: 'class/:key',
        lazy: () => import('./pages/class/[key]'),
        getStaticPaths: () => FAILURE_CLASS_KEYS.map(key => `class/${key}`),
      },
      {
        path: 'incident/:id',
        lazy: () => import('./pages/incident/[id]'),
        getStaticPaths: () => tableRows.map(row => `incident/${row.id}`),
      },
      {
        path: '*',
        lazy: () => import('./pages/404'),
      },
    ],
  },
]
