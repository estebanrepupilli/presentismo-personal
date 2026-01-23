import React, { useState } from 'react';
import type { Settings } from '../types';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    settings: Settings;
    onUpdateSettings: (s: Partial<Settings>) => void;
    onExport: () => void;
    onImport: (f: File) => Promise<boolean>;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
    isOpen,
    onClose,
    settings,
    onUpdateSettings,
    onExport,
    onImport
}) => {
    const [importStatus, setImportStatus] = useState<string>('');

    if (!isOpen) return null;

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImportStatus('Importando...');
            const success = await onImport(file);
            if (success) {
                setImportStatus('Importación exitosa. Recargando...');
                setTimeout(() => {
                    window.location.reload();
                }, 1000);
            } else {
                setImportStatus('Error en la importación.');
            }
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <h2 className="title" style={{ marginBottom: '1rem' }}>Configuración</h2>

                <div className="form-group">
                    <label>Hora de Ingreso</label>
                    <input
                        type="time"
                        className="form-input"
                        value={settings.workStartTime}
                        onChange={(e) => onUpdateSettings({ workStartTime: e.target.value })}
                    />
                </div>

                <div className="form-group">
                    <label>Hora de Salida</label>
                    <input
                        type="time"
                        className="form-input"
                        value={settings.workEndTime}
                        onChange={(e) => onUpdateSettings({ workEndTime: e.target.value })}
                    />
                </div>

                <div className="form-group">
                    <label>Tolerancia (minutos)</label>
                    <input
                        type="number"
                        className="form-input"
                        value={settings.minutesTolerance}
                        onChange={(e) => onUpdateSettings({ minutesTolerance: parseInt(e.target.value) || 0 })}
                    />
                </div>

                <hr style={{ borderColor: 'var(--border-light)', margin: '1.5rem 0' }} />

                <div className="form-group">
                    <label>Gestión de Datos</label>
                    <div style={{ display: 'flex', gap: '0.5rem', flexDirection: 'column' }}>
                        <button className="btn-primary" style={{ background: 'var(--text-muted)' }} onClick={onExport}>
                            Exportar Datos (Backup)
                        </button>
                        <label className="btn-primary" style={{ background: 'var(--color-primary)', textAlign: 'center', cursor: 'pointer', color: 'white' }}>
                            Importar Backup
                            <input type="file" accept=".json" hidden onChange={handleFileChange} />
                        </label>
                        {importStatus && <small style={{ textAlign: 'center' }}>{importStatus}</small>}
                    </div>
                </div>

                <div className="modal-actions">
                    <button className="btn-icon" onClick={onClose} style={{ borderRadius: '8px' }}>Cerrar</button>
                </div>
            </div>
        </div>
    );
};
