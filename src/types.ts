export interface Settings {
    workStartTime: string;
    workEndTime: string;
    minutesTolerance: number;
}

export interface Shift {
    id: string;
    entryTime: string; // ISO String
    exitTime?: string; // ISO String
}

export interface AttendanceEntry {
    date: string; // YYYY-MM-DD
    shifts: Shift[];
}

export interface AppData {
    settings: Settings;
    entries: Record<string, AttendanceEntry>; // Keyed by YYYY-MM-DD
}

export const DEFAULT_SETTINGS: Settings = {
    workStartTime: '09:00',
    workEndTime: '18:00',
    minutesTolerance: 20,
};
