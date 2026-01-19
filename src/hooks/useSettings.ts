import { useState, useEffect } from 'react';
import { storageService } from '../services/storage';
import { type Settings, DEFAULT_SETTINGS } from '../types';

export function useSettings() {
    const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

    useEffect(() => {
        const data = storageService.get();
        setSettings(data.settings);
    }, []);

    const updateSettings = (newSettings: Partial<Settings>) => {
        storageService.updateSettings(newSettings);
        setSettings(prev => ({ ...prev, ...newSettings }));
    };

    const importData = async (file: File) => {
        try {
            await storageService.importData(file);
            // Reload state after import
            const data = storageService.get();
            setSettings(data.settings);
            // We might need to trigger a reload or event for entries to update too if they are in a different hook.
            // For simplicity, a full page reload is safest/easiest for "Import", 
            // or we expose a global event listener. Let's return success and let UI decide.
            return true;
        } catch (e) {
            console.error(e);
            return false;
        }
    };

    return {
        settings,
        updateSettings,
        exportData: storageService.exportData,
        importData
    };
}
