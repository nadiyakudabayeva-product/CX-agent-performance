import { createBrowserRouter } from 'react-router'

import { AppShell } from '@/components/app-shell'
import AgentProfilePage from '@/pages/agent-profile'
import DashboardPage from '@/pages/dashboard'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'agents/:agentId', element: <AgentProfilePage /> },
    ],
  },
])
