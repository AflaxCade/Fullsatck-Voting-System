import { useContext } from "react";
import { Navigate } from "react-router";
import AuthContext from "../context/AuthContext";

/**
 * PublicRoute - For routes that guests can see, but authenticated users will be redirected
 */
const PublicRoute = ({ children }) => {
    const { user } = useContext(AuthContext);

    if (user) {
        // Redirect authenticated users based on role
        if (user.role === "admin") {
            return <Navigate to="/dashboard" replace />;
        } else if (user.role === "voter") {
            return <Navigate to="/home" replace />;
        }
    }

    return children;
};

export default PublicRoute;