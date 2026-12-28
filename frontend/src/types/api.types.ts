export interface ApiResponse<T> {
    success: boolean;
    statusCode: number;
    message: string;
    data: T;
}

export interface HealthStatus {
    status: string;
    service: string;
    uptime: number;
    timestamp: string;
}