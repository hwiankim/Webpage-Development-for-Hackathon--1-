import { createBrowserRouter } from 'react-router';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { HackathonDetail } from './pages/HackathonDetail';
import { Camp } from './pages/Camp';
import { Rankings } from './pages/Rankings';
import { Settings } from './pages/Settings';
import { MyTeams } from './pages/MyTeams';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      {
        index: true,
        Component: Home,
      },
      {
        path: 'hackathons/:slug',
        Component: HackathonDetail,
      },
      {
        path: 'camp',
        Component: Camp,
      },
      {
        path: 'my-teams',
        Component: MyTeams,
      },
      {
        path: 'rankings',
        Component: Rankings,
      },
      {
        path: 'settings',
        Component: Settings,
      },
      {
        path: '*',
        Component: () => (
          <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">404</h2>
            <p className="text-gray-600 mb-4">페이지를 찾을 수 없습니다.</p>
            <a href="/" className="text-indigo-600 hover:underline">
              홈으로 돌아가기
            </a>
          </div>
        ),
      },
    ],
  },
]);