import { NavLink, Outlet } from "react-router-dom";

function UserDashboard() {
  const navClass = ({ isActive }) => isActive ? "tab-link active" : "tab-link";

  return (
    <div>
      <nav className="tab-nav">
        <NavLink to="all-articles" className={navClass}>All Articles</NavLink>
      </nav>
      <Outlet />
    </div>
  );
}

export default UserDashboard;
