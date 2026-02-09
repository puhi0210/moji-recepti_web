import { Link, NavLink, useNavigate } from "react-router-dom";
import { clearTokens } from "../auth";

export default function Navbar({ user }) {
  const nav = useNavigate();

  function onLogout() {
    clearTokens();
    nav("/login");
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light border-bottom">
      <div className="container">
        <Link className="navbar-brand" to="/recipes">Moji Recepti</Link>

        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mrNav">
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="mrNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <NavLink className="nav-link" to="/recipes">Recipes</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/inventory">Inventory</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/shopping-lists">Shopping Lists</NavLink>
            </li>
          </ul>

          <div className="d-flex align-items-center gap-3">
            <span className="text-muted small">
              {user?.fullName ? user.fullName : user?.email ? user.email : ""}
            </span>
            <button className="btn btn-outline-secondary btn-sm" onClick={onLogout}>
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
