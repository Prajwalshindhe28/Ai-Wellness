import React from 'react';
import { type ChatHistoryHook, type ChatSettingsHook, type RemindersHook, type View } from '../types';
import { SlidersHorizontal, Trash2, Bot, BellRing, Shield } from 'lucide-react';

interface SettingsProps {
    chatHistoryHook: ChatHistoryHook;
    chatSettingsHook: ChatSettingsHook;
    remindersHook: RemindersHook;
    setActiveView: (view: View) => void;
}

const Settings: React.FC<SettingsProps> = ({ chatHistoryHook, chatSettingsHook, remindersHook, setActiveView }) => {
    const { clearHistory } = chatHistoryHook;
    const { settings, setSettings } = chatSettingsHook;
    const { settings: reminderSettings, setSettings: setReminderSettings } = remindersHook;

    const handleResetHistory = () => {
        if (window.confirm('Are you sure you want to delete your entire chat history? This action cannot be undone.')) {
            clearHistory();
            alert('Chat history has been cleared.');
        }
    };

    const handleChatSettingChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const { name, value } = e.target;
        setSettings(prev => ({ ...prev, [name]: value }));
    };

    const handleReminderToggle = (key: keyof typeof reminderSettings) => {
        setReminderSettings(prev => ({
            ...prev,
            [key]: { ...prev[key], enabled: !prev[key].enabled }
        }));
    };

    const handleReminderIntervalChange = (key: keyof typeof reminderSettings, value: string) => {
        setReminderSettings(prev => ({
            ...prev,
            [key]: { ...prev[key], interval: Number(value) }
        }));
    };


    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
            <div className="flex items-center gap-4">
                <SlidersHorizontal className="h-10 w-10 text-primary" />
                <div>
                    <h2 className="text-3xl font-bold">Settings</h2>
                    <p className="text-muted-foreground">Customize your Aura experience.</p>
                </div>
            </div>

            <div className="glass-card p-6 rounded-2xl">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-3"><Bot className="h-6 w-6 text-primary"/> AI Chatbot Customization</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                        <label htmlFor="personality" className="font-semibold text-muted-foreground">Personality</label>
                        <select
                            id="personality"
                            name="personality"
                            value={settings.personality}
                            onChange={handleChatSettingChange}
                            className="w-full py-2 px-3 bg-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary border border-border"
                        >
                            <option value="empathetic">Empathetic</option>
                            <option value="professional">Professional</option>
                            <option value="friendly">Friendly</option>
                            <option value="stoic">Stoic</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="tone" className="font-semibold text-muted-foreground">Tone</label>
                        <select
                            id="tone"
                            name="tone"
                            value={settings.tone}
                            onChange={handleChatSettingChange}
                             className="w-full py-2 px-3 bg-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary border border-border"
                        >
                            <option value="casual">Casual</option>
                            <option value="formal">Formal</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="verbosity" className="font-semibold text-muted-foreground">Verbosity</label>
                        <select
                            id="verbosity"
                            name="verbosity"
                            value={settings.verbosity}
                            onChange={handleChatSettingChange}
                             className="w-full py-2 px-3 bg-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary border border-border"
                        >
                            <option value="concise">Concise</option>
                            <option value="balanced">Balanced</option>
                            <option value="detailed">Detailed</option>
                        </select>
                    </div>
                </div>
                 <p className="text-sm text-muted-foreground mt-4">Your preferences are saved automatically and will be applied to new conversations.</p>
            </div>

             <div className="glass-card p-6 rounded-2xl">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-3"><BellRing className="h-6 w-6 text-primary"/> Reminders & Notifications</h3>
                <p className="text-sm text-muted-foreground mb-6">Enable notifications to get gentle nudges for your wellness goals throughout the day. You may need to grant browser permission.</p>
                
                <div className="space-y-6">
                    {/* Mindful Moment Reminder */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between">
                        <div>
                            <p className="font-semibold text-foreground">Mindful Moment</p>
                            <p className="text-sm text-muted-foreground">Periodic reminders to take a short break.</p>
                        </div>
                        <div className="flex items-center gap-4 mt-2 sm:mt-0">
                            <select 
                                value={reminderSettings.mindfulMoment.interval} 
                                onChange={(e) => handleReminderIntervalChange('mindfulMoment', e.target.value)}
                                disabled={!reminderSettings.mindfulMoment.enabled}
                                className="w-full py-2 px-3 bg-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary border border-border disabled:opacity-50"
                            >
                                <option value="2">Every 2 hours</option>
                                <option value="3">Every 3 hours</option>
                                <option value="4">Every 4 hours</option>
                            </select>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" checked={reminderSettings.mindfulMoment.enabled} onChange={() => handleReminderToggle('mindfulMoment')} className="sr-only peer" />
                                <div className="w-11 h-6 bg-secondary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                            </label>
                        </div>
                    </div>
                    {/* Hydration Reminder */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between">
                        <div>
                            <p className="font-semibold text-foreground">Hydration</p>
                            <p className="text-sm text-muted-foreground">Stay hydrated throughout your shift.</p>
                        </div>
                        <div className="flex items-center gap-4 mt-2 sm:mt-0">
                            <select 
                                value={reminderSettings.hydration.interval} 
                                onChange={(e) => handleReminderIntervalChange('hydration', e.target.value)}
                                disabled={!reminderSettings.hydration.enabled}
                                className="w-full py-2 px-3 bg-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary border border-border disabled:opacity-50"
                            >
                                <option value="1">Every hour</option>
                                <option value="2">Every 2 hours</option>
                            </select>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" checked={reminderSettings.hydration.enabled} onChange={() => handleReminderToggle('hydration')} className="sr-only peer" />
                                <div className="w-11 h-6 bg-secondary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                            </label>
                        </div>
                    </div>
                    {/* End of Shift Reminder */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between">
                        <div>
                            <p className="font-semibold text-foreground">End of Shift Check-in</p>
                            <p className="text-sm text-muted-foreground">A nudge to log your stress after your shift.</p>
                        </div>
                         <div className="flex items-center gap-4 mt-2 sm:mt-0">
                            <select 
                                value={reminderSettings.endOfShift.interval} 
                                onChange={(e) => handleReminderIntervalChange('endOfShift', e.target.value)}
                                disabled={!reminderSettings.endOfShift.enabled}
                                className="w-full py-2 px-3 bg-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary border border-border disabled:opacity-50"
                            >
                                <option value="8">Every 8 hours</option>
                                <option value="12">Every 12 hours</option>
                            </select>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" checked={reminderSettings.endOfShift.enabled} onChange={() => handleReminderToggle('endOfShift')} className="sr-only peer" />
                                <div className="w-11 h-6 bg-secondary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            <div className="glass-card p-6 rounded-2xl">
                <h3 className="text-xl font-bold mb-2">Data Management</h3>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between">
                    <div>
                        <p className="font-semibold">Reset Chat History</p>
                        <p className="text-sm text-muted-foreground">Permanently delete all of your conversations with Aura.</p>
                    </div>
                    <button
                        onClick={handleResetHistory}
                        className="mt-4 sm:mt-0 flex items-center gap-2 py-2 px-4 rounded-lg font-semibold text-white bg-destructive hover:bg-red-700 transition-colors"
                    >
                        <Trash2 className="h-4 w-4" /> Reset History
                    </button>
                </div>
            </div>

            <div className="glass-card p-6 rounded-2xl">
                <h3 className="text-xl font-bold mb-2 flex items-center gap-3"><Shield className="h-6 w-6 text-primary"/> Privacy & Security</h3>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between">
                    <div>
                        <p className="font-semibold">Privacy Policy</p>
                        <p className="text-sm text-muted-foreground">Review how your data is handled in this application.</p>
                    </div>
                    <button
                        onClick={() => setActiveView('privacy')}
                        className="mt-4 sm:mt-0 flex items-center gap-2 py-2 px-4 rounded-lg font-semibold text-white bg-secondary hover:bg-muted transition-colors"
                    >
                        View Policy
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Settings;