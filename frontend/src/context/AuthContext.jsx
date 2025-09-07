import { createContext, useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { jwtDecode } from "jwt-decode";
import { getValidAccessToken } from "../utils/tokenHelper";
import axios from "axios";
import { toast } from "sonner";

const AuthContext = createContext();

export default AuthContext;

export const AuthProvider = ({ children }) => {

    const navigate = useNavigate();

    const apiUrl = import.meta.env.VITE_API_BASE_URL;

    const [authTokens, setAuthTokens] = useState(() =>
        localStorage.getItem("authTokens")
            ? JSON.parse(localStorage.getItem("authTokens"))
            : null
    );
    const [user, setUser] = useState(() => localStorage.getItem('authTokens') ? jwtDecode(localStorage.getItem('authTokens')) : null);

    const [loading, setLoading] = useState(true);

    const loginUser = async (username, password) => {
        try {
            const response = await axios.post(
                `${apiUrl}/auth/jwt/create/`,
                {
                    username: username,
                    password: password,
                },
                {
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            );
            if (response.status === 200) {
                const data = response.data;
                if (data.access && data.refresh) {
                    localStorage.setItem("authTokens", JSON.stringify(data));
                    setAuthTokens(data);
                    setUser(jwtDecode(data.access));
                    return true;
                }
                return false;
            }
        } catch (error) {
            console.error("Error logging in:", error);
        }
    };

    const logoutUser = async () => {
        try {
            const tokens = await getValidAccessToken();
            if (!tokens?.access) return;
            if (tokens?.refresh) {
                await axios.post(
                    `${apiUrl}/auth/jwt/logout/`,
                    { refresh: tokens.refresh },
                    {
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `JWT ${tokens.access}`,
                        },
                    }
                );
            }
        } catch (err) {
            console.error("Logout failed:", err.response?.data || err.message);
        } finally {
            setAuthTokens(null);
            setUser(null);
            localStorage.removeItem('authTokens');
            navigate('/login');
            toast.info("You have been logged out. Please log in again.");
        }
    };

    useEffect(() => {
        if (authTokens) {
            setUser(jwtDecode(authTokens.access))
        }
        setLoading(false);

    }, [authTokens, loading]);

    const contextData = {
        user,
        setUser,
        authTokens,
        setAuthTokens,
        loginUser,
        logoutUser,
    };

    return (
        <AuthContext.Provider value={contextData}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
