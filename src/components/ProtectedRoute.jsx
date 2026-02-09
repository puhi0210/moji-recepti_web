import { Navigate } from "react-router-dom";
import { getAccessToken } from "../auth";

export default function ProtectedRoute({ children }) {
  return getAccessToken() ? children : <Navigate to="/login" replace />;
}
