import Header from "./Header";
import { Outlet } from "react-router-dom";

function RootLayout() {
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "var(--bg)" }}>
      <Header />
      <main className="page-wrap">
        <Outlet />
      </main>
    </div>
  );
}

export default RootLayout;
