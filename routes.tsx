import Home from './pages/Home';
import Login from './pages/Login';
import YourCompanion from './pages/YourCompanion';
import MyJournal from './pages/MyJournal';
import MemorySpace from './pages/MemorySpace';
import Reflection from './pages/Reflection';
import About from './pages/About';
import type { ReactNode } from 'react';

export interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
  /** Accessible without login. Routes without this flag require authentication. Has no effect when RouteGuard is not in use. */
  public?: boolean;
}

export const routes: RouteConfig[] = [
  {
    name: 'Home',
    path: '/',
    element: <Home />,
    public: true,
  },
  {
    name: 'Login',
    path: '/login',
    element: <Login />,
    public: true,
    visible: false,
  },
  {
    name: 'Your Companion',
    path: '/companion',
    element: <YourCompanion />,
    public: true,
  },
  {
    name: 'My Journal',
    path: '/journal',
    element: <MyJournal />,
    public: true,
  },
  {
    name: 'Memory Space',
    path: '/memory',
    element: <MemorySpace />,
    public: true,
  },
  {
    name: 'Reflection',
    path: '/reflection',
    element: <Reflection />,
    public: true,
  },
  {
    name: 'About',
    path: '/about',
    element: <About />,
    public: true,
  }
];
