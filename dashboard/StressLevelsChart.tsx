import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, ReferenceArea } from 'recharts';

const stressData = [
    { time: '11:11', stress: 65, timeLabel: '11:11' }, { time: '11:41', stress: 78 }, { time: '12:11', stress: 60 },
    { time: '12:41', stress: 72 }, { time: '13:11', stress: 65 }, { time: '13:41', stress: 55 },
    { time: '14:11', stress: 68 }, { time: '14:41', stress: 62 }, { time: '15:11', stress: 50 },
    { time: '15:41', stress: 58 }, { time: '16:11', stress: 45 }, { time: '16:41', stress: 52 },
    { time: '17:11', stress: 42 }, { time: '17:37', stress: 38 }, { time: '18:07', stress: 45, timeLabel: '18:07' },
    { time: '18:37', stress: 40 }, { time: '19:07', stress: 35 }, { time: '19:37', stress: 30 },
    { time: '20:07', stress: 38 }, { time: '20:37', stress: 32 }, { time: '21:07', stress: 28 },
    { time: '21:37', stress: 35 }, { time: '22:07', stress: 25 }, { time: '22:37', stress: 33 },
    { time: '23:07', stress: 30 }, { time: '23:37', stress: 40 }, { time: '00:07', stress: 45 },
    { time: '00:34', stress: 50 }, { time: '01:04', stress: 55, timeLabel: '01:04' }, { time: '01:34', stress: 48 },
    { time: '02:04', stress: 60 }, { time: '02:34', stress: 55 }, { time: '03:04', stress: 65 },
    { time: '03:34', stress: 58 }, { time: '04:04', stress: 70 }, { time: '04:34', stress: 62 },
    { time: '05:04', stress: 75 }, { time: '05:34', stress: 80 }, { time: '06:04', stress: 68 },
    { time: '06:34', stress: 72 }, { time: '07:04', stress: 65 }, { time: '07:31', stress: 78 },
    { time: '08:01', stress: 70, timeLabel: '08:01' }, { time: '08:31', stress: 65 }, { time: '09:01', stress: 75 },
    { time: '09:31', stress: 68 }, { time: '10:01', stress: 60 }, { time: '10:31', stress: 55 },
    { time: '11:01', stress: 50 },
];


const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="p-2 bg-card border border-border rounded-lg shadow-lg">
                <p className="font-bold text-foreground">{`Stress: ${payload[0].value}`}</p>
                <p className="text-sm text-muted-foreground">{`Time: ${payload[0].payload.time}`}</p>
            </div>
        );
    }
    return null;
};

const StressLevelsChart: React.FC = () => {
    return (
        <div className="glass-card p-6 rounded-2xl transition-transform duration-300 ease-in-out hover:scale-[0.98]">
            <h3 className="text-xl font-bold text-foreground mb-4">Stress Levels (Last 24h)</h3>
            <ResponsiveContainer width="100%" height={350}>
                <LineChart
                    data={stressData}
                    margin={{
                        top: 20, right: 30, left: 0, bottom: 5,
                    }}
                >
                    <CartesianGrid stroke="var(--border)" strokeDasharray="3 0" />
                    <XAxis
                        dataKey="timeLabel"
                        tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                        interval={0}
                        padding={{ left: 20, right: 20 }}
                    />
                    <YAxis
                        domain={[0, 100]}
                        tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'var(--primary)', strokeWidth: 1, strokeDasharray: '3 3' }} />

                    <ReferenceLine y={75} stroke="var(--destructive)" strokeDasharray="4 4" />
                    <ReferenceLine y={40} stroke="#F59E0B" strokeDasharray="4 4" />
                    
                    <text x="98%" y={75} textAnchor="end" fill="var(--destructive)" dy={-8} fontSize="12" fontWeight="bold">High</text>
                    <text x="98%" y={40} textAnchor="end" fill="#F59E0B" dy={16} fontSize="12" fontWeight="bold">Medium</text>

                    <ReferenceArea y={105} ifOverflow="visible" stroke="none" fill="none" label={{ value: 'Afternoon Shift', position: 'insideTopLeft', fill: 'var(--muted-foreground)', fontSize: '12px', offset: 20, x: 150 }} />
                    <ReferenceArea y={105} ifOverflow="visible" stroke="none" fill="none" label={{ value: 'Morning Shift', position: 'insideTopLeft', fill: 'var(--muted-foreground)', fontSize: '12px', offset: 20, x: 450 }} />

                    <Line type="monotone" dataKey="stress" stroke="#3B82F6" strokeWidth={2} dot={false} activeDot={{ r: 6 }} />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};

export default StressLevelsChart;