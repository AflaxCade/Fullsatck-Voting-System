import { useContext } from "react";
import { Navigate } from "react-router";
import AuthContext from "../context/AuthContext";

/**
 * PrivateRoute - Protects routes based on authentication and optional role
 * @param {ReactNode} children - Component to render if allowed
 * @param {Array} allowedRoles - Optional list of roles that can access this route
 */
const PrivateRoute = ({ children, allowedRoles }) => {
    const { user } = useContext(AuthContext);

    if (!user) {
        // Not logged in → send to landing page
        return <Navigate to="/" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // Logged in but role is not allowed → send to landing page
        return <Navigate to="/" replace />;
    }

    return children;
};

export default PrivateRoute;
