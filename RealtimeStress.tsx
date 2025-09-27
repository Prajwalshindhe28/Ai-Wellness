import React from 'react';
import { Waves, Mic, MicOff, RefreshCw } from 'lucide-react';
import { type RealtimeStressHook } from '../types';

interface RealtimeStressProps {
    realtimeStressHook: RealtimeStressHook;
}

const RealtimeStress: React.FC<RealtimeStressProps> = ({ realtimeStressHook }) => {
    const { status, stressLevel, startMonitoring, stopMonitoring } = realtimeStressHook;

    const getGaugeColor = () => {
        if (stressLevel < 40) return 'stroke-emerald-500'; // Low stress
        if (stressLevel < 70) return 'stroke-amber-500'; // Medium stress
        return 'stroke-red-500'; // High stress
    };
    
    const getStatusInfo = () => {
        const level = Math.round(stressLevel);
        if (level < 40) return { text: "Result: Calm and focused.", advice: "This is a great state for productivity and clear thinking." };
        if (level < 70) return { text: "Result: Moderate stress detected.", advice: "Consider taking a short break or a few deep breaths to reset." };
        return { text: "Result: High stress detected.", advice: "It's a good time for a micro-intervention. Try a guided breathing exercise." };
    };

    const strokeDashoffset = 502 - (502 * stressLevel) / 100;

    const renderContent = () => {
        switch (status) {
            case 'permission_denied':
                return (
                    <div className="text-center">
                        <MicOff className="h-16 w-16 text-red-500 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-white">Microphone Access Denied</h3>
                        <p className="text-gray-400 mt-2">Please enable microphone permissions in your browser settings to use the live stress meter.</p>
                    </div>
                );
            case 'idle':
                 return (
                    <div className="text-center">
                        <Waves className="h-16 w-16 text-violet-500 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-white">Ready for Stress Analysis</h3>
                        <p className="text-gray-400 mt-2 mb-6">Get a snapshot of your current stress level based on vocal and ambient analysis.</p>
                        <button onClick={startMonitoring} className="flex items-center justify-center gap-2 w-full max-w-xs mx-auto py-3 px-4 rounded-lg font-semibold text-white bg-violet-600 hover:bg-violet-700 transition-colors">
                           <Mic className="h-5 w-5"/> Start Analysis
                        </button>
                    </div>
                );
            case 'analyzing':
                return (
                     <div className="flex flex-col items-center text-center">
                        <div className="relative w-64 h-64">
                            <svg className="w-full h-full" viewBox="0 0 200 200">
                                <circle cx="100" cy="100" r="80" strokeWidth="20" className="stroke-gray-700" fill="none" />
                                <circle
                                    cx="100"
                                    cy="100"
                                    r="80"
                                    strokeWidth="20"
                                    className={`transform -rotate-90 origin-center transition-all duration-1000 ease-linear ${getGaugeColor()}`}
                                    fill="none"
                                    strokeDasharray="502.65"
                                    strokeDashoffset={strokeDashoffset}
                                    strokeLinecap="round"
                                />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-lg font-semibold text-gray-400 animate-pulse">Analyzing...</span>
                                <span className="text-5xl font-bold text-white mt-2">{Math.round(stressLevel)}</span>
                            </div>
                        </div>
                        <div className="mt-6 w-full max-w-md">
                            <h3 className="text-xl font-bold text-white">Listening for a moment...</h3>
                            <p className="text-gray-400 mt-2">Please speak normally or let me analyze the ambient sound.</p>
                        </div>
                        <button onClick={stopMonitoring} className="mt-6 flex items-center justify-center gap-2 py-2 px-6 rounded-lg font-semibold text-white bg-red-600 hover:bg-red-700 transition-colors">
                           <MicOff className="h-5 w-5"/> Cancel
                        </button>
                    </div>
                );
            case 'complete':
                const info = getStatusInfo();
                 return (
                    <div className="flex flex-col items-center text-center">
                        <div className="relative w-64 h-64">
                            <svg className="w-full h-full" viewBox="0 0 200 200">
                                <circle cx="100" cy="100" r="80" strokeWidth="20" className="stroke-gray-700" fill="none" />
                                <circle
                                    cx="100"
                                    cy="100"
                                    r="80"
                                    strokeWidth="20"
                                    className={`transform -rotate-90 origin-center ${getGaugeColor()}`}
                                    fill="none"
                                    strokeDasharray="502.65"
                                    strokeDashoffset={strokeDashoffset}
                                    strokeLinecap="round"
                                />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-6xl font-bold text-white">{Math.round(stressLevel)}</span>
                                <span className="text-sm font-semibold text-gray-400">Stress Level</span>
                            </div>
                        </div>
                        <div className="mt-6 w-full max-w-md">
                            <h3 className="text-xl font-bold text-white">{info.text}</h3>
                            <p className="text-gray-400 mt-2">{info.advice}</p>
                        </div>
                        <button onClick={startMonitoring} className="mt-6 flex items-center justify-center gap-2 py-2 px-6 rounded-lg font-semibold text-white bg-violet-600 hover:bg-violet-700 transition-colors">
                           <RefreshCw className="h-5 w-5"/> Analyze Again
                        </button>
                    </div>
                );
        }
    }
    
    return (
        <div className="glass-card h-full rounded-2xl p-4 sm:p-6 flex flex-col items-center justify-center animate-fadeIn">
            <h2 className="text-3xl font-bold text-white mb-4 self-start">Real-time Stress Meter</h2>
            <div className="flex-1 flex w-full items-center justify-center">
                {renderContent()}
            </div>
        </div>
    );
};

export default RealtimeStress;
