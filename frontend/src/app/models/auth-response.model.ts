export interface AuthResponse {
    token: string;
    expirationSeconds: number;
    id: number;
    role: string;
}