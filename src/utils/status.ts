import type { AttendanceEntry, Settings, Shift } from '../types';
import { parse, isAfter, isBefore, addMinutes, subMinutes, format } from 'date-fns';

export type DayStatus = 'PERFECT' | 'WARNING' | 'INCOMPLETE' | 'EMPTY' | 'FUTURE';

export function getDayStatus(
    dateStr: string,
    entry: AttendanceEntry | undefined,
    settings: Settings
): DayStatus {
    const todayStr = format(new Date(), 'yyyy-MM-dd');

    // Future
    if (dateStr > todayStr) return 'FUTURE';

    // Empty
    if (!entry || !entry.shifts || entry.shifts.length === 0) {
        return dateStr === todayStr ? 'EMPTY' : 'INCOMPLETE';
    }

    // Check for Incomplete Shifts (Missing Exit)
    // IMPORTANT: If it's TODAY and the Last Shift is missing exit, it might just be "In Progress" (not red yet?)
    // But for simplicity/strictness, let's keep it INCOMPLETE but maybe render differently or treat as Warning?
    // User requirement: "Rojo si no estan marcados ingreso o egreso".
    const hasOpenShift = entry.shifts.some(s => !s.exitTime);

    if (hasOpenShift) {
        // If it's today, it might be the current active shift.
        if (dateStr === todayStr) {
            // It's acceptable to have an open shift today. 
            // We can return WARNING (Yellow) or a new status 'ACTIVE'.
            // Let's return WARNING for now to show "In Progress".
            return 'WARNING';
        }
        return 'INCOMPLETE';
    }

    // Analyze Times for "PERFECT" (Green)
    // Logic: First Entry matches Start Time, Last Exit matches End Time.

    // Sort shifts by time just in case
    const sortedShifts = [...entry.shifts].sort((a, b) =>
        new Date(a.entryTime).getTime() - new Date(b.entryTime).getTime()
    );

    const firstShift = sortedShifts[0];
    const lastShift = sortedShifts[sortedShifts.length - 1];

    if (!firstShift || !lastShift) return 'INCOMPLETE'; // Should be covered by length check

    const dateObj = new Date(dateStr + 'T00:00:00');
    const scheduleStart = parse(settings.workStartTime, 'HH:mm', dateObj);
    const scheduleEnd = parse(settings.workEndTime, 'HH:mm', dateObj);
    const tolerance = settings.minutesTolerance;

    // Check First Entry
    const validEntryStart = subMinutes(scheduleStart, tolerance);
    const validEntryEnd = addMinutes(scheduleStart, tolerance);
    const actualEntry = new Date(firstShift.entryTime);
    const isEntryOk = isAfter(actualEntry, validEntryStart) && isBefore(actualEntry, validEntryEnd);

    // Check Last Exit
    const validExitStart = subMinutes(scheduleEnd, tolerance);
    const validExitEnd = addMinutes(scheduleEnd, tolerance);
    const actualExit = new Date(lastShift.exitTime!); // Safe because we checked hasOpenShift
    const isExitOk = isAfter(actualExit, validExitStart) && isBefore(actualExit, validExitEnd);

    if (isEntryOk && isExitOk) {
        return 'PERFECT';
    }

    return 'WARNING';
}

export function calculateTotalMinutes(shifts: Shift[]): number {
    return shifts.reduce((total, shift) => {
        if (!shift.entryTime || !shift.exitTime) return total;
        const entry = new Date(shift.entryTime);
        const exit = new Date(shift.exitTime);
        const diffMs = exit.getTime() - entry.getTime();
        return total + Math.max(0, Math.floor(diffMs / (1000 * 60)));
    }, 0);
}

export function formatMinutes(minutes: number): string {
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hrs}h ${mins}m`;
}

export function getStatusColor(status: DayStatus): string {
    switch (status) {
        case 'PERFECT': return 'var(--status-ok)';
        case 'WARNING': return 'var(--status-late)';
        case 'INCOMPLETE': return 'var(--status-missing)';
        case 'EMPTY': return 'var(--status-empty)';
        case 'FUTURE': return 'transparent';
        default: return 'var(--bg-card)';
    }
}
