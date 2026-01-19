import type { AppData, AttendanceEntry } from '../types';
import { DEFAULT_SETTINGS } from '../types';
import { differenceInDays, parseISO } from 'date-fns';

const STORAGE_KEY = 'attendance_app_data';

export const storageService = {
    get: (): AppData => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                return { settings: DEFAULT_SETTINGS, entries: {} };
            }
            const data = JSON.parse(raw);

            // Migration: Convert old single-entry format to new shifts format
            let migrated = false;
            Object.keys(data.entries).forEach(key => {
                const entry = data.entries[key];
                if (!entry.shifts) {
                    // Old format
                    migrated = true;
                    const newShifts: any[] = [];
                    if (entry.entryTime) {
                        newShifts.push({
                            id: crypto.randomUUID(),
                            entryTime: entry.entryTime,
                            exitTime: entry.exitTime
                        });
                    }
                    entry.shifts = newShifts;
                    // Clean up old props
                    delete entry.entryTime;
                    delete entry.exitTime;
                }
            });

            if (migrated) {
                console.log("Migrated data to new Shifts format");
                localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
            }

            return data;
        } catch (e) {
            console.error('Failed to load data', e);
            return { settings: DEFAULT_SETTINGS, entries: {} };
        }
    },

    set: (data: AppData) => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            console.error('Failed to save data', e);
        }
    },

    updateSettings: (newSettings: Partial<AppData['settings']>) => {
        const data = storageService.get();
        data.settings = { ...data.settings, ...newSettings };
        storageService.set(data);
    },

    // Prune entries older than 90 days from the given date (default today)
    pruneOldEntries: () => {
        const data = storageService.get();
        const today = new Date();
        const newEntries: Record<string, AttendanceEntry> = {};
        let prunedCount = 0;

        Object.keys(data.entries).forEach(key => {
            // Assuming key is YYYY-MM-DD, strict parsing might be safer but this is fast
            const entryDate = parseISO(key);
            if (differenceInDays(today, entryDate) <= 90) {
                newEntries[key] = data.entries[key];
            } else {
                prunedCount++;
            }
        });

        if (prunedCount > 0) {
            data.entries = newEntries;
            storageService.set(data);
            console.log(`Pruned ${prunedCount} old entries.`);
        }
    },

    upsertEntry: (date: string, entryUpdate: Partial<AttendanceEntry>) => {
        const data = storageService.get();
        const existing = data.entries[date] || { date };
        data.entries[date] = { ...existing, ...entryUpdate };

        // Auto-prune on new writes to keep DB clean
        storageService.pruneOldEntries();

        storageService.set(data);
    },

    exportData: () => {
        const data = storageService.get();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `attendance_backup_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    },

    importData: async (file: File): Promise<boolean> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const content = e.target?.result as string;
                    const data = JSON.parse(content);
                    // Basic validation
                    if (!data.settings || !data.entries) {
                        throw new Error('Invalid backup file format');
                    }
                    storageService.set(data);
                    resolve(true);
                } catch (err) {
                    console.error('Import failed', err);
                    reject(err);
                }
            };
            reader.readAsText(file);
        });
    }
};
