import { Navigate } from "react-router-dom";
import { getUserRole } from "../services/auth";
import Forbidden from "../pages/Forbidden";

export default function ProtectedRoute({ children, allowedRoles }) {
  const role = getUserRole();

  // Not logged in
  if (!role) {
    return <Navigate to="/" replace />;
  }

  // Role not allowed
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Forbidden />;
  }

  return children;
}