export type ReportTargetType = 'USER' | 'RIDE';
export type ReportStatus = 'OPEN' | 'REVIEWED' | 'RESOLVED' | 'REJECTED';

export interface Report {
    id: number;
    reporterId: number;
    reporterName: string;
    targetType: ReportTargetType;
    targetId: number;
    reason: string;
    details: string;
    status: ReportStatus;
    createdAt: string;
    adminNote: string | null;
}

export interface CreateReport {
    targetType: ReportTargetType;
    targetId: number;
    reason: string;
    details: string;
}
