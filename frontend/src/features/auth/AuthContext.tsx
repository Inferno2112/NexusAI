import { createContext, useContext } from "react";
import type { User, LoginInput, RegisterInput } from "./auth.types";

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (input: LoginInput) => Promise<void>;
    register: (input: RegisterInput) => Promise<void>;
    logout: () => Promise<void>;
    logoutAll: () => Promise<void>;
    refresh: () => Promise<void>;
}

export const AuthContext =
    createContext<AuthContextType | undefined>(
        undefined
    );

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
};
