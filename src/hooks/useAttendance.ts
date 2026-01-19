import { useState, useEffect, useCallback } from 'react';
import { storageService } from '../services/storage';
import type { AttendanceEntry, Shift } from '../types';
import { format } from 'date-fns';

export function useAttendance() {
    const [entries, setEntries] = useState<Record<string, AttendanceEntry>>({});

    const refreshEntries = useCallback(() => {
        const data = storageService.get();
        setEntries(data.entries);
    }, []);

    useEffect(() => {
        refreshEntries();
        const handleStorageChange = () => refreshEntries();
        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, [refreshEntries]);

    // --- Actions ---

    const markEntry = () => {
        const now = new Date();
        const dateStr = format(now, 'yyyy-MM-dd');
        const timeStr = now.toISOString();

        const data = storageService.get();
        const entry = data.entries[dateStr] || { date: dateStr, shifts: [] };

        // Check if there is already an open shift, if so, maybe error? 
        // But UI switches button to "Exit", so this shouldn't happen via main button.
        // Just add new shift.
        const newShift: Shift = {
            id: crypto.randomUUID(),
            entryTime: timeStr
        };

        entry.shifts.push(newShift);

        storageService.upsertEntry(dateStr, { shifts: entry.shifts });
        refreshEntries();
    };

    const markExit = () => {
        const now = new Date();
        const dateStr = format(now, 'yyyy-MM-dd');
        const timeStr = now.toISOString();

        const data = storageService.get();
        const entry = data.entries[dateStr];

        if (!entry || !entry.shifts.length) return;

        // Find the last open shift (no exit time)
        // To be safe, we usually want the *latest* one.
        const lastShiftIndex = entry.shifts.length - 1;
        const lastShift = entry.shifts[lastShiftIndex];

        if (!lastShift.exitTime) {
            lastShift.exitTime = timeStr;
            storageService.upsertEntry(dateStr, { shifts: entry.shifts });
            refreshEntries();
        }
    };

    // --- CRUD for Manual Editing ---

    const addManualShift = (date: string, shift: Omit<Shift, 'id'>) => {
        const data = storageService.get();
        const entry = data.entries[date] || { date, shifts: [] };
        const newShift = { ...shift, id: crypto.randomUUID() };
        entry.shifts.push(newShift);
        storageService.upsertEntry(date, { shifts: entry.shifts });
        refreshEntries();
    }

    const updateShift = (date: string, shiftId: string, updates: Partial<Shift>) => {
        const data = storageService.get();
        const entry = data.entries[date];
        if (!entry) return;

        entry.shifts = entry.shifts.map(s => s.id === shiftId ? { ...s, ...updates } : s);
        storageService.upsertEntry(date, { shifts: entry.shifts });
        refreshEntries();
    };

    const deleteShift = (date: string, shiftId: string) => {
        const data = storageService.get();
        const entry = data.entries[date];
        if (!entry) return;

        entry.shifts = entry.shifts.filter(s => s.id !== shiftId);

        // If no shifts left, keeping the entry object is fine, it just renders empty.
        storageService.upsertEntry(date, { shifts: entry.shifts });
        refreshEntries();
    };

    const getTodayEntry = (): AttendanceEntry | undefined => {
        const today = format(new Date(), 'yyyy-MM-dd');
        return entries[today];
    };

    const isCurrentlyWorking = (): boolean => {
        const todayEntry = getTodayEntry();
        if (!todayEntry || !todayEntry.shifts.length) return false;
        const lastShift = todayEntry.shifts[todayEntry.shifts.length - 1];
        return !lastShift.exitTime;
    }

    return {
        entries,
        refreshEntries,
        markEntry,
        markExit,
        getTodayEntry,
        isCurrentlyWorking,
        addManualShift,
        updateShift,
        deleteShift
    };
}
