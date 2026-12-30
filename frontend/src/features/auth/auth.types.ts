export interface User {
    id: string;
    name: string;
    email: string;
    avatarUrl: string | null;
    role: "user" | "admin";
    createdAt: string;
}

export interface AuthResponse {
    user: User;
    accessToken: string;
}

export interface LoginInput {
    email: string;
    password: string;
}

export interface RegisterInput {
    name: string;
    email: string;
    password: string;
}