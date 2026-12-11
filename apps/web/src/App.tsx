import { Outlet, ScrollRestoration } from 'react-router-dom';
import './App.css';

function Root() {
  return (
    <div>
      <header>
        <h1>Cookbook</h1>
      </header>

      <main>
        <Outlet />
        <ScrollRestoration />
      </main>
    </div>
  );
}

export default Root;
