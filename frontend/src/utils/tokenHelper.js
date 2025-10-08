import { jwtDecode } from "jwt-decode";
import dayjs from "dayjs";
import axios from "axios";
import { toast } from "sonner";

const apiUrl = import.meta.env.VITE_API_BASE_URL;

let isRefreshing = false;
let refreshPromise = null;

const refreshToken = async (refreshTokenValue) => {
    try {
        const response = await axios.post(`${apiUrl}/auth/jwt/refresh/`, {
            refresh: refreshTokenValue,
        });
        const newTokens = response.data;
        localStorage.setItem("authTokens", JSON.stringify(newTokens));
        window.dispatchEvent(new CustomEvent("token_updated")); // Dispatch event
        return newTokens;
    } catch (err) {
        console.error("Token refresh failed", err);
        toast.error("Session expired, please log in again.");
        localStorage.removeItem("authTokens");
        window.dispatchEvent(new CustomEvent("token_updated")); // Dispatch event even on failure
        return null;
    }
};

export const getValidAccessToken = async () => {
    let tokens = JSON.parse(localStorage.getItem("authTokens"));

    if (!tokens?.access) {
        return null;
    }

    const decoded = jwtDecode(tokens.access);
    const isExpired = dayjs.unix(decoded.exp).diff(dayjs()) < 1;

    if (!isExpired) {
        return tokens;
    }

    if (!tokens.refresh) {
        localStorage.removeItem("authTokens");
        window.dispatchEvent(new CustomEvent("token_updated"));
        return null;
    }

    if (isRefreshing) {
        return await refreshPromise;
    }

    isRefreshing = true;
    refreshPromise = refreshToken(tokens.refresh);

    const result = await refreshPromise;

    isRefreshing = false;
    refreshPromise = null;

    return result;
};