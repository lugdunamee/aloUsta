import axios, { AxiosError, AxiosRequestConfig } from 'axios';
const api = axios.create({
    baseURL: 'http://localhost:9091',
});

// Добавляем токен в каждый запрос
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
            console.log("🔍 [AXIOS] Запрос отправлен с токеном");
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Обрабатываем ошибки 401 (истекший токен)
api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

        // 1. Если получили 401 и еще не пытались рефрешить
        if (error.response && error.response.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            console.log("🔄 [AXIOS] Токен просрочен, пробуем обновить...");

            const refreshToken = localStorage.getItem('refreshToken');

            // Если рефреш-токена нет, сразу идем логиниться
            if (!refreshToken) {
                console.error("❌ [AXIOS] Refresh token не найден!");
                localStorage.removeItem('token');
                window.location.href = '/login';
                return Promise.reject(error);
            }

            try {
                // Запрос на обновление токена (используем axios, а не api)
                const res = await axios.post('http://localhost:9091/refresh', {
                    refreshToken: refreshToken,
                });

                if (res.status === 200) {
                    console.log("✅ [AXIOS] Токен успешно обновлен!");
                    localStorage.setItem('token', res.data.token);
                    localStorage.setItem('refreshToken', res.data.refreshToken);

                    // Повторяем оригинальный запрос с новым токеном
                    if (originalRequest.headers) {
                        originalRequest.headers.Authorization = `Bearer ${res.data.token}`;
                    }
                    return api(originalRequest);
                }
            } catch (refreshError) {
                // Если refresh token тоже истек или рефреш не удался
                console.error("❌ [AXIOS] Ошибка при рефреше токена:", refreshError);
                localStorage.removeItem('token');
                localStorage.removeItem('refreshToken');
                window.location.href = '/login';
                return Promise.reject(refreshError);
            }
        }

        // 2. Принудительный редирект, если Gateway заблокировал запрос (401 или 403)
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
            console.warn("⚠️ [AXIOS] Доступ запрещен (401/403), редирект.");
            localStorage.removeItem('token');
            // localStorage.removeItem('token');
            // window.location.href = '/login'; //  ЭТО проверка токена
        }

        return Promise.reject(error);
    }
);

export default api;