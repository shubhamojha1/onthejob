import type { RouteRecord } from 'vite-react-ssg'
import learning from './generated/learning-index.json'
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
        lazy: () => import('./pages/interview/index'),
      },
      {
        path: 'interview/:key',
        lazy: () => import('./pages/interview/[key]'),
        getStaticPaths: () => learning.cases.map(entry => `interview/${entry.key}`),
      },
      {
        path: 'learn/:key',
        lazy: () => import('./pages/learn/[key]'),
        getStaticPaths: () => learning.topics.map(topic => `learn/${topic.key}`),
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
        // Built as 404.html, which Vercel serves for any address that does not exist.
        path: '404',
        lazy: () => import('./pages/404'),
      },
      {
        path: '*',
        lazy: () => import('./pages/404'),
      },
    ],
  },
]
