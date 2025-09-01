import { jwtDecode } from "jwt-decode";
import dayjs from "dayjs";
import axios from "axios";
import { toast } from "sonner";

const apiUrl = import.meta.env.VITE_API_BASE_URL;

export const getValidAccessToken = async () => {
  let tokens = JSON.parse(localStorage.getItem("authTokens"));
  if (!tokens?.access) return null;

  const decoded = jwtDecode(tokens.access);
  const isExpired = dayjs.unix(decoded.exp).diff(dayjs()) < 1;

  if (isExpired && tokens?.refresh) {
    try {
      const refreshResponse = await axios.post(`${apiUrl}/auth/jwt/refresh/`, {
        refresh: tokens.refresh,
      });
      tokens = refreshResponse.data;
      localStorage.setItem("authTokens", JSON.stringify(tokens));
    } catch (err) {
      console.error("Token refresh failed", err);
      toast.error("Session expired, please log in again.");
      localStorage.removeItem("authTokens");
      return null;
    }
  }

  return tokens || null;
};
