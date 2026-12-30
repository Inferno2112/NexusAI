import {
    useEffect,
    useState
} from "react";

import type { ReactNode } from "react";

import { api, setAccessToken } from "../../lib/api";

import type {
    User,
    AuthResponse,
    LoginInput,
    RegisterInput
} from "./auth.types";

import type {
    ApiResponse
} from "../../types/api.types";

import { AuthContext } from "./AuthContext";

// Share simultaneous refresh requests in this tab.
let refreshPromise: Promise<AuthResponse> | null = null;

const requestRefresh = () => {
    if (!refreshPromise) {
        refreshPromise = api
            .post<ApiResponse<AuthResponse>>(
                "/auth/refresh"
            )
            .then(response => response.data.data)
            .finally(() => {
                refreshPromise = null;
            });
    }

    return refreshPromise;
};

export const AuthProvider = ({
    children
}: {
    children: ReactNode
}) => {

    const [user, setUser] = useState<User | null>(null);

    const [loading, setLoading] = useState(true);

    const applySession = (session: AuthResponse) => {
        setAccessToken(session.accessToken);
        setUser(session.user);
    };

    const clearSession = () => {
        setAccessToken(null);
        setUser(null);
    };

    useEffect(() => {
        let active = true;

        requestRefresh()
            .then(session => {
                if (active) {
                    applySession(session);
                }
            })
            .catch(() => {
                if (active) {
                    clearSession();
                }
            })
            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, []);

    const login = async (input: LoginInput) => {
        const response = await api
            .post<ApiResponse<AuthResponse>>(
                "/auth/login",
                input
            );

        applySession(response.data.data);
    };

    const register = async (
        input: RegisterInput
    ) => {
        await api.post(
            "/auth/register",
            input
        );
    };

    const refresh = async () => {
        try {
            const session = await requestRefresh();

            applySession(session);

        } catch (error) {
            clearSession();
            throw error;
        }
    };

    const logout = async () => {
        await api.post("/auth/logout");

        clearSession();
    };

    const logoutAll = async () => {
        await api.post("/auth/logout-all");
        clearSession();
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                logout,
                logoutAll,
                refresh
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};
