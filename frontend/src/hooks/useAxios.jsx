import axios from 'axios';
import { jwtDecode } from "jwt-decode";
import dayjs from 'dayjs';
import { useContext, useEffect } from 'react';
import { useNavigate } from 'react-router';
import AuthContext from '../context/AuthContext';

const baseURL = 'http://localhost:8000';
let isRefreshing = false;
let refreshPromise = null;

const useAxios = () => {
    const { authTokens, setUser, setAuthTokens } = useContext(AuthContext);
    const navigate = useNavigate();

    const axiosInstance = axios.create({
        baseURL,
        headers: {
            Authorization: `JWT ${authTokens?.access}`,
        },
    });

    useEffect(() => {
        const requestInterceptor = axiosInstance.interceptors.request.use(
            async req => {
                if (!authTokens) return req;

                const user = jwtDecode(authTokens.access);
                const isExpired = dayjs.unix(user.exp).diff(dayjs()) < 1;

                if (!isExpired) {
                    req.headers.Authorization = `JWT ${authTokens.access}`;
                    return req;
                }

                // If a refresh is already in progress, wait for it
                if (isRefreshing) {
                    await refreshPromise;
                    req.headers.Authorization = `JWT ${
                        JSON.parse(localStorage.getItem('authTokens')).access
                    }`;
                    return req;
                }

                isRefreshing = true;
                refreshPromise = new Promise(async (resolve, reject) => {
                    try {
                        const response = await axios.post(`${baseURL}/auth/jwt/refresh/`, {
                            refresh: authTokens.refresh,
                        });

                        localStorage.setItem('authTokens', JSON.stringify(response.data));
                        setAuthTokens(response.data);
                        
                        const userResponse = await axios.get(`${baseURL}/auth/users/me/`, {
                            headers: {
                                Authorization: `JWT ${response.data.access}`,
                            },
                        });
                        setUser(userResponse.data);

                        req.headers.Authorization = `JWT ${response.data.access}`;
                        resolve();

                    } catch (error) {
                        console.error('Token refresh failed:', error);
                        setAuthTokens(null);
                        setUser(null);
                        localStorage.removeItem('authTokens');
                        navigate('/login', {
                            replace: true,
                            state: { message: 'Session expired. Please log in again.' },
                        });
                        reject(error);
                    } finally {
                        isRefreshing = false;
                        refreshPromise = null;
                    }
                });

                await refreshPromise;
                return req;
            }
        );

        return () => {
            axiosInstance.interceptors.request.eject(requestInterceptor);
        };
    }, [authTokens, navigate, setAuthTokens, setUser]);

    return axiosInstance;
};

export default useAxios;