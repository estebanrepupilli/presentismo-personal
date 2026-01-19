import React, { useMemo } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isToday } from 'date-fns';
import { es } from 'date-fns/locale';
import type { AttendanceEntry, Settings } from '../types';
import { getDayStatus, getStatusColor } from '../utils/status';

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
    }, []);

    const weekDays = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

    // Fill empty spaces for start of month
    const startDayOfWeek = getDay(startOfMonth(today));
    const emptyKeyPre = Array.from({ length: startDayOfWeek });

    return (
        <div className="card">
            <h3 className="title" style={{ fontSize: '1.2rem', marginBottom: '1rem', textTransform: 'capitalize' }}>
                {format(today, 'MMMM yyyy', { locale: es })}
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
                                minHeight: '60px', /* Make cells taller to fit text */
                                padding: '4px',
                                cursor: 'pointer'
                            }}
                            onClick={() => onDayClick(dateStr)}
                        >
                            <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>{format(day, 'd')}</span>

                            {/* Compact Shift View */}
                            {entry && entry.shifts && (
                                <div style={{ fontSize: '0.6rem', display: 'flex', flexDirection: 'column', width: '100%', overflow: 'hidden' }}>
                                    {entry.shifts.slice(0, 2).map((s) => ( // Show max 2 shifts
                                        <span key={s.id} style={{ whiteSpace: 'nowrap' }}>
                                            {format(new Date(s.entryTime), 'HH:mm')}
                                            {s.exitTime ? ` - ${format(new Date(s.exitTime), 'HH:mm')}` : ' - ...'}
                                        </span>
                                    ))}
                                    {entry.shifts.length > 2 && <span>+ more</span>}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
