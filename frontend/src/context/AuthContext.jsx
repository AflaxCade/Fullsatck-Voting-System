import { createContext, useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { jwtDecode } from "jwt-decode";
import dayjs from 'dayjs';
import { toast } from "sonner";
import axios from "axios";

const AuthContext = createContext();

export default AuthContext;

export const AuthProvider = ({ children }) => {

    const navigate = useNavigate();

    const [authTokens, setAuthTokens] = useState(() =>
        localStorage.getItem("authTokens")
            ? JSON.parse(localStorage.getItem("authTokens"))
            : null
    );
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const loginUser = async (username, password) => {
        try {
            const response = await axios.post(
                "http://127.0.0.1:8000/auth/jwt/create/",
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

                    // Fetch user details
                    const userResponse = await axios.get("http://127.0.0.1:8000/auth/users/me/", {
                        headers: {
                            Authorization: `JWT ${data.access}`,
                        },
                    });
                    if (!userResponse) {
                        throw new Error("Failed to fetch user details");
                    }
                    setUser(userResponse.data);
                    return true;
                }
                return false;
            }
        } catch (error) {
            console.error("Error logging in:", error);
        }
    };

    const logoutUser = async () => {
        setAuthTokens(null)
        setUser(null)
        localStorage.removeItem('authTokens')
        await navigate('/login')
    }

    // Fetch user details if tokens exist (on mount or when tokens change)
    useEffect(() => {
        const fetchUser = async () => {
            if (authTokens && authTokens.access) {
                const userDecoded = jwtDecode(authTokens.access);
                const isExpired = dayjs.unix(userDecoded.exp).diff(dayjs()) < 1;

                // Only proceed if the token is not expired
                if (!isExpired) {
                    try {
                        const userResponse = await axios.get(
                            "http://127.0.0.1:8000/auth/users/me/",
                            {
                                headers: {
                                    Authorization: `JWT ${authTokens.access}`,
                                },
                            }
                        );
                        setUser(userResponse.data);
                    } catch (error) {
                        console.error("Failed to fetch user in AuthContext:", error);
                    }
                }
            } else {
                setUser(null);
            }
            setLoading(false);
        };
        fetchUser();
    }, [authTokens]);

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
