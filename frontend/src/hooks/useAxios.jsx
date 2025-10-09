import axios from 'axios';
import { useContext, useEffect, useMemo } from 'react';
import AuthContext from '../context/AuthContext';
import { getValidAccessToken } from '../utils/tokenHelper';

const apiUrl = import.meta.env.VITE_API_BASE_URL;

const useAxios = () => {
    const { authTokens, logoutUser } = useContext(AuthContext);

    const axiosInstance = useMemo(() => axios.create({
        baseURL: apiUrl,
    }), []);

    useEffect(() => {
        const requestInterceptor = axiosInstance.interceptors.request.use(
            async req => {
                // Don't add auth header for login, refresh, or other auth endpoints
                if (req.url.includes('/auth/')) {
                    return req;
                }

                const validTokens = await getValidAccessToken();

                if (validTokens?.access) {
                    req.headers.Authorization = `JWT ${validTokens.access}`;
                    return req;
                }

                // If getValidAccessToken returns null, refresh has failed.
                logoutUser();

                // Reject the request to prevent the original API call from proceeding.
                return Promise.reject(new Error("Session expired. Please log in again."));
            },
            error => Promise.reject(error)
        );

        return () => {
            axiosInstance.interceptors.request.eject(requestInterceptor);
        };
    }, [authTokens, logoutUser, axiosInstance]);

    return axiosInstance;
};

export default useAxios;