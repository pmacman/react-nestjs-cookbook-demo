import Navigation from '@/components/Navigation';
import { Outlet, ScrollRestoration } from 'react-router-dom';
import './App.css';

function Root() {
  return (
    <div>
      <header>
        <Navigation />
      </header>

      <main>
        <Outlet />
        <ScrollRestoration />
      </main>
    </div>
  );
}

export default Root;
