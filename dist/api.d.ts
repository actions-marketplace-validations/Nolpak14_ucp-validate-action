import type { ValidationResult } from './types';
export declare class ApiError extends Error {
    statusCode?: number | undefined;
    constructor(message: string, statusCode?: number | undefined);
}
export declare function validateDomain(domain: string, apiUrl: string, apiKey?: string): Promise<ValidationResult>;
