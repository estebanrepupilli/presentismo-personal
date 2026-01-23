import { useState, useEffect } from 'react';
import { useAttendance } from './hooks/useAttendance';
import { useSettings } from './hooks/useSettings';
import { SettingsModal } from './components/SettingsModal';
import { DayDetailModal } from './components/DayDetailModal';
import { Calendar } from './components/Calendar';
import type { Shift } from './types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { formatMinutes } from './utils/status';
// Styles
import './styles/global.css';
import './styles/components.css';

function App() {
  const {
    entries,
    markEntry,
    markExit,
    isCurrentlyWorking,
    getTodayEntry,
    addManualShift,
    updateShift,
    deleteShift
  } = useAttendance();
  const { settings, updateSettings, exportData, importData } = useSettings();

  const [isSettingsOpen, setSettingsOpen] = useState(false);
  const [selectedDayLine, setSelectedDayLine] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const working = isCurrentlyWorking();
  const todayEntry = getTodayEntry();
  const activeShift = working ? todayEntry?.shifts.find((s: Shift) => !s.exitTime) : null;

  const activeDurationMinutes = activeShift
    ? Math.floor((currentTime.getTime() - new Date(activeShift.entryTime).getTime()) / (1000 * 60))
    : 0;

  // "Jornada Completada" logic is less relevant with multi-shift. 
  // We just allow toggling Entry/Exit.

  return (
    <div className="app-container">
      <div className="header-action-container">
        {/* Header */}
        <header className="header">
          <div>
            <h1 className="title">Control Horario</h1>
            <p style={{ color: 'var(--text-muted)' }}>
              {format(currentTime, 'EEEE d, MMMM', { locale: es })}
            </p>
          </div>
          <button className="btn-icon" onClick={() => setSettingsOpen(true)}>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
          </button>
        </header>

        {/* Main Action */}
        <div className="action-area">
          <button
            className={`btn-action ${working ? 'exit' : 'entry'}`}
            onClick={working ? markExit : markEntry}
          >
            <div>{working ? 'SALIDA' : 'INGRESO'}</div>
            <div style={{ fontSize: '1rem', fontWeight: 'normal' }}>
              {format(currentTime, 'HH:mm:ss')}
            </div>
            {working && (
              <div style={{ fontSize: '0.8rem', fontWeight: '500', marginTop: '4px', opacity: 0.9 }}>
                🕒 {formatMinutes(activeDurationMinutes)}
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Calendar */}
      <Calendar
        entries={entries}
        settings={settings}
        onDayClick={(date) => setSelectedDayLine(date)}
      />

      {/* Modals */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={updateSettings}
        onExport={exportData}
        onImport={importData}
      />

      <DayDetailModal
        isOpen={!!selectedDayLine}
        onClose={() => setSelectedDayLine(null)}
        date={selectedDayLine}
        entry={selectedDayLine ? entries[selectedDayLine] : undefined}
        onAddShift={addManualShift}
        onUpdateShift={updateShift}
        onDeleteShift={deleteShift}
      />
    </div>
  );
}

export default App;
