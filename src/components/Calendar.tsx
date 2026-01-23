import React, { useMemo } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isToday } from 'date-fns';
import { es } from 'date-fns/locale';
import type { AttendanceEntry, Settings } from '../types';
import { getDayStatus, getStatusColor, calculateTotalMinutes, formatMinutes } from '../utils/status';

interface CalendarProps {
    entries: Record<string, AttendanceEntry>;
    settings: Settings;
    onDayClick: (date: string) => void;
}

export const Calendar: React.FC<CalendarProps> = ({ entries, settings, onDayClick }) => {
    const today = new Date();
    const days = useMemo(() => {
        const start = startOfMonth(today);
        const end = endOfMonth(today);
        return eachDayOfInterval({ start, end });
    }, [today]);

    const monthlyTotalMinutes = useMemo(() => {
        return Object.entries(entries).reduce((total, [dateStr, entry]) => {
            const date = new Date(dateStr + 'T00:00:00');
            // Only sum if it's the current month
            if (date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear()) {
                return total + calculateTotalMinutes(entry.shifts);
            }
            return total;
        }, 0);
    }, [entries, today]);

    const weekDays = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

    // Fill empty spaces for start of month
    const startDayOfWeek = getDay(startOfMonth(today));
    const emptyKeyPre = Array.from({ length: startDayOfWeek });

    return (
        <div className="card">
            <h3 className="title" style={{ fontSize: '1.2rem', marginBottom: '1rem', textTransform: 'capitalize', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>{format(today, 'MMMM yyyy', { locale: es })}</span>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    Total mes: {formatMinutes(monthlyTotalMinutes)}
                </span>
            </h3>

            <div className="calendar-grid">
                {weekDays.map(d => <div key={d} className="calendar-header">{d}</div>)}

                {emptyKeyPre.map((_, i) => <div key={`empty-${i}`} />)}

                {days.map(day => {
                    const dateStr = format(day, 'yyyy-MM-dd');
                    const entry = entries[dateStr];
                    const status = getDayStatus(dateStr, entry, settings);
                    const color = getStatusColor(status);

                    return (
                        <div
                            key={dateStr}
                            className={`calendar-day ${isToday(day) ? 'today' : ''}`}
                            style={{
                                backgroundColor: color,
                                flexDirection: 'column',
                                justifyContent: 'flex-start',
                                gap: '2px',
                                minHeight: '60px',
                                padding: '4px',
                                cursor: 'pointer',
                                position: 'relative'
                            }}
                            onClick={() => onDayClick(dateStr)}
                        >
                            <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>{format(day, 'd')}</span>

                            {entry && entry.shifts && entry.shifts.length > 0 && (
                                <>
                                    <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-main)' }}>
                                        {formatMinutes(calculateTotalMinutes(entry.shifts))}
                                    </div>

                                    {/* Tooltip on hover */}
                                    <div className="day-tooltip">
                                        <div style={{ fontWeight: 700, marginBottom: '4px', borderBottom: '1px solid var(--border-light)', paddingBottom: '2px' }}>
                                            {format(day, "EEEE d 'de' MMMM", { locale: es })}
                                        </div>
                                        {entry.shifts.map((s, idx) => (
                                            <div key={s.id} style={{ fontSize: '0.75rem', marginBottom: '2px' }}>
                                                Turno {idx + 1}: {format(new Date(s.entryTime), 'HH:mm')}
                                                {s.exitTime ? ` - ${format(new Date(s.exitTime), 'HH:mm')}` : ' - ...'}
                                            </div>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
