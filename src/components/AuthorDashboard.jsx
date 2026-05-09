import { NavLink, Outlet } from "react-router-dom";

function AuthorDashboard() {
  const navClass = ({ isActive }) => isActive ? "tab-link active" : "tab-link";

  return (
    <div>
      <nav className="tab-nav">
        <NavLink to="articles"  className={navClass}>Articles</NavLink>
        <NavLink to="article"   className={navClass}>Write</NavLink>
        <NavLink to="analytics" className={navClass}>Analytics</NavLink>
      </nav>
      <Outlet />
    </div>
  );
}

export default AuthorDashboard;
