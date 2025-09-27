import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { type StressDataHook, type RealtimeStressHook } from '../types';
import { getStressInsights } from '../services/geminiService';
import { TrendingUp, Activity, BarChart2, Smile, BrainCircuit, Loader2, AlertTriangle } from 'lucide-react';
import BurnoutPredictor from './dashboard/BurnoutPredictor';
import StressLevelsChart from './dashboard/StressLevelsChart';
import TaskList from './dashboard/TaskList';

interface DashboardProps {
    stressDataHook: StressDataHook;
    realtimeStressHook: RealtimeStressHook;
}

const Dashboard: React.FC<DashboardProps> = ({ stressDataHook, realtimeStressHook }) => {
    const { stressLogs, wellnessActivities, sleepLogs, eventLogs, emotionJournal } = stressDataHook;
    const [insights, setInsights] = useState<{ summary: string; insight: string } | null>(null);
    const [isLoadingInsights, setIsLoadingInsights] = useState(true);

    useEffect(() => {
        const fetchInsights = async () => {
            setIsLoadingInsights(true);
            const result = await getStressInsights(stressLogs, sleepLogs, eventLogs);
            setInsights(result);
            setIsLoadingInsights(false);
        };
        fetchInsights();
    }, [stressLogs, sleepLogs, eventLogs]);

    const formattedStressData = stressLogs.map(log => ({
        name: new Date(log.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        level: log.level,
    })).slice(-10);

    const emotionFrequency = emotionJournal.reduce((acc, entry) => {
        acc[entry.primaryEmotion] = (acc[entry.primaryEmotion] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const emotionChartData = Object.keys(emotionFrequency).map(emotion => ({
        name: emotion,
        value: emotionFrequency[emotion]
    }));
    
    const EMOTION_COLORS: Record<string, string> = {
        Joy: '#34D399',
        Sadness: '#3B82F6',
        Anger: '#EF4444',
        Fear: '#8B5CF6',
        Surprise: '#F59E0B',
        Disgust: '#10B981',
    };

    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            return (
                <div className="p-2 bg-card border border-border rounded-lg shadow-lg">
                    <p className="font-bold text-foreground">{`${label}`}</p>
                    <p className="text-sm text-primary">{`Stress Level : ${payload[0].value}`}</p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="space-y-6 animate-fadeIn">
            <h2 className="text-3xl font-bold">Wellness Overview</h2>
            
            <StressLevelsChart />
            
            <div className="grid grid-cols-1 gap-6">
                <BurnoutPredictor />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="glass-card p-6 rounded-2xl">
                    <h3 className="text-xl font-bold text-foreground mb-4 flex items-center"><TrendingUp className="mr-2 text-primary"/>Stress Trend</h3>
                    {stressLogs.length > 1 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={formattedStressData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                                <XAxis dataKey="name" tick={{ fill: 'var(--muted-foreground)' }}/>
                                <YAxis domain={[0, 10]} tick={{ fill: 'var(--muted-foreground)' }} />
                                <Tooltip content={<CustomTooltip />}/>
                                <Legend />
                                <Line type="monotone" dataKey="level" name="Stress Level" stroke="var(--primary)" strokeWidth={2} activeDot={{ r: 8 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-72 flex items-center justify-center text-muted-foreground">
                            <BarChart2 className="w-8 h-8 mr-2"/>
                            <p>Log at least two stress levels to see your trend.</p>
                        </div>
                    )}
                </div>
                <div className="glass-card p-6 rounded-2xl">
                    <h3 className="text-xl font-bold text-foreground mb-4 flex items-center"><Smile className="mr-2 text-amber-500"/>Emotion Analysis</h3>
                    {emotionChartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                {/* FIX: Explicitly cast `percent` to a number to resolve TypeScript error during arithmetic operation. */}
                                <Pie 
                                    data={emotionChartData} 
                                    dataKey="value" 
                                    nameKey="name" 
                                    cx="50%" 
                                    cy="50%" 
                                    outerRadius={100} 
                                    isAnimationActive={false}
                                    labelLine={{ stroke: 'var(--muted-foreground)' }}
                                    label={({ name, percent }) => `${name} ${(Number(percent) * 100).toFixed(0)}%`}>
                                    {emotionChartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={EMOTION_COLORS[entry.name] || '#8884d8'} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{backgroundColor: 'var(--card)', border: '1px solid var(--border)'}}/>
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-72 flex items-center justify-center text-muted-foreground">
                             <BarChart2 className="w-8 h-8 mr-2"/>
                            <p>Use the Emotion Wheel in 'Tools' to log your feelings.</p>
                        </div>
                    )}
                </div>
            </div>
            
            <TaskList />
        </div>
    );
};

export default Dashboard;