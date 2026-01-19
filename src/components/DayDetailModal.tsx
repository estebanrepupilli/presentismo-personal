import React, { useState } from 'react';
import type { AttendanceEntry, Shift } from '../types';
import { format } from 'date-fns';
import { parseISO } from 'date-fns';

interface DayDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    date: string | null;
    entry: AttendanceEntry | undefined;
    onAddShift: (date: string, shift: Omit<Shift, 'id'>) => void;
    onUpdateShift: (date: string, shiftId: string, updates: Partial<Shift>) => void;
    onDeleteShift: (date: string, shiftId: string) => void;
}

export const DayDetailModal: React.FC<DayDetailModalProps> = ({
    isOpen,
    onClose,
    date,
    entry,
    onAddShift,
    onUpdateShift,
    onDeleteShift
}) => {
    const [isAdding, setIsAdding] = useState(false);
    const [newEntryTime, setNewEntryTime] = useState('');
    const [newExitTime, setNewExitTime] = useState('');

    if (!isOpen || !date) return null;

    // Format date for display
    const dateDisplay = format(parseISO(date), 'dd/MM/yyyy');

    const handleAdd = () => {
        if (!newEntryTime) return; // Entry is required

        // Construct ISO strings roughly (user input is HH:mm)
        // We combine with the selected Date
        const entryIso = `${date}T${newEntryTime}:00.000`;
        const exitIso = newExitTime ? `${date}T${newExitTime}:00.000` : undefined;

        onAddShift(date, {
            entryTime: entryIso,
            exitTime: exitIso
        });

        setIsAdding(false);
        setNewEntryTime('');
        setNewExitTime('');
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h2 className="title" style={{ fontSize: '1.25rem', margin: 0 }}>
                        Detalle del Día <br />
                        <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>{dateDisplay}</span>
                    </h2>
                    <button className="btn-icon" onClick={onClose}>✕</button>
                </div>

                <div style={{ maxHeight: '300px', overflowY: 'auto', marginBottom: '1.5rem' }}>
                    {!entry || entry.shifts.length === 0 ? (
                        <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>
                            No hay registros para este día.
                        </p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {entry.shifts.map((shift, index) => (
                                <div key={shift.id} className="card" style={{ padding: '0.75rem', boxShadow: 'none', border: '1px solid var(--border-light)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                        <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Turno {index + 1}</span>
                                        <button
                                            onClick={() => { if (confirm('¿Eliminar turno?')) onDeleteShift(date, shift.id); }}
                                            style={{ color: 'var(--color-danger)', background: 'none', fontSize: '1.2rem', padding: 0 }}
                                        >
                                            🗑️
                                        </button>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                                        <div>
                                            <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Ingreso</label>
                                            <input
                                                type="time"
                                                className="form-input"
                                                style={{ padding: '4px', fontSize: '0.9rem' }}
                                                value={format(new Date(shift.entryTime), 'HH:mm')}
                                                onChange={(e) => {
                                                    const newIso = `${date}T${e.target.value}:00.000`; // Keep simple
                                                    onUpdateShift(date, shift.id, { entryTime: newIso });
                                                }}
                                            />
                                        </div>
                                        <div>
                                            <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Salida</label>
                                            <input
                                                type="time"
                                                className="form-input"
                                                style={{ padding: '4px', fontSize: '0.9rem' }}
                                                value={shift.exitTime ? format(new Date(shift.exitTime), 'HH:mm') : ''}
                                                onChange={(e) => {
                                                    if (!e.target.value) {
                                                        // Handle clear?
                                                        // Maybe tricky with native time input.
                                                        return;
                                                    }
                                                    const newIso = `${date}T${e.target.value}:00.000`;
                                                    onUpdateShift(date, shift.id, { exitTime: newIso });
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {isAdding ? (
                    <div className="card" style={{ background: 'var(--bg-body)', padding: '1rem' }}>
                        <h4 style={{ marginBottom: '0.5rem', fontSize: '0.9rem' }}>Nuevo Turno</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.5rem' }}>
                            <input
                                type="time"
                                className="form-input"
                                value={newEntryTime}
                                onChange={e => setNewEntryTime(e.target.value)}
                                placeholder="Ingreso"
                            />
                            <input
                                type="time"
                                className="form-input"
                                value={newExitTime}
                                onChange={e => setNewExitTime(e.target.value)}
                                placeholder="Salida"
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                            <button className="btn-primary" style={{ background: 'var(--text-muted)', padding: '4px 8px', fontSize: '0.8rem' }} onClick={() => setIsAdding(false)}>Cancelar</button>
                            <button className="btn-primary" style={{ padding: '4px 8px', fontSize: '0.8rem' }} onClick={handleAdd}>Guardar</button>
                        </div>
                    </div>
                ) : (
                    <button className="btn-primary" style={{ width: '100%' }} onClick={() => setIsAdding(true)}>
                        + Agregar Turno
                    </button>
                )}

            </div>
        </div>
    );
};
