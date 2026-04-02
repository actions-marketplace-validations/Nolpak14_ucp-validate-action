export interface ValidationResult {
    ok: boolean;
    domain: string;
    profile_url: string;
    ucp_version: string | null;
    ai_readiness: {
        score: number;
        grade: string;
        level: string;
        label: string;
    };
    score_breakdown: {
        ucp: ScoreComponent;
        schema: ScoreComponent;
        performance: ScoreComponent;
        total: number;
        maxTotal: number;
    };
    sdk_validation: {
        validated: boolean;
        sdk_version: string;
        compliant: boolean;
    };
    ucp: {
        found: boolean;
        score: number;
        issues: ValidationIssue[];
    };
    issues: ValidationIssue[];
}
export interface ScoreComponent {
    score: number;
    maxScore: number;
    status: string;
}
export interface ValidationIssue {
    severity: 'error' | 'warn' | 'info';
    code: string;
    path?: string;
    message: string;
    hint?: string;
}
export type Grade = 'A' | 'B' | 'C' | 'D' | 'F';
