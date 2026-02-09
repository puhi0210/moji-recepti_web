import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

export default function Layout({ user }) {
  return (
    <div>
      <Navbar user={user} />
      <Outlet />
    </div>
  );
}
