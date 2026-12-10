import { NavLink } from 'react-router-dom';

function Navigation() {
  return (
    <nav className="nav">
      <NavLink to="/" className="nav-link">
        Home
      </NavLink>
      <NavLink to="/recipe" className="nav-link">
        Recipe
      </NavLink>
    </nav>
  );
}

export default Navigation;
