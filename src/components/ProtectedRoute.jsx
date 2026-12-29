import { Fragment, jsx } from "react/jsx-runtime";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return /* @__PURE__ */ jsx(Navigate, { to: "/login", state: { from: location.pathname + location.search }, replace: true });
  }
  if (requireAdmin && !isAdmin) {
    return /* @__PURE__ */ jsx(Navigate, { to: "/dashboard", replace: true });
  }
  return /* @__PURE__ */ jsx(Fragment, { children });
}
export {
  ProtectedRoute
};
