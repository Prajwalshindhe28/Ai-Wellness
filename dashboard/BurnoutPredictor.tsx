import React, { useState } from 'react';
import { Clock, Heart, Users, Bed, BrainCircuit, Loader2, ArrowLeft } from 'lucide-react';
import { getBurnoutPrediction } from '../../services/geminiService';
import { type BurnoutPredictionResult } from '../../types';

interface SliderProps {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  icon: React.ElementType;
}

const SliderInput: React.FC<SliderProps> = ({ label, unit, value, min, max, onChange, icon: Icon }) => (
    <div className="flex flex-col">
        <div className="flex justify-between items-center mb-1">
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Icon className="h-4 w-4" />{label}
            </label>
            <span className="text-sm font-semibold text-foreground">{value} {unit}</span>
        </div>
        <input
            type="range"
            min={min}
            max={max}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
        />
    </div>
);


const BurnoutPredictor: React.FC = () => {
    const [view, setView] = useState<'form' | 'result'>('form');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<BurnoutPredictionResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        workHours: 8,
        patientsSeen: 15,
        heartRate: 80,
        sleepHours: 7,
    });

    const handleInputChange = (field: keyof typeof formData, value: number) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setResult(null);
        setError(null);

        const predictionResult = await getBurnoutPrediction(
            formData.workHours,
            formData.heartRate,
            formData.patientsSeen,
            formData.sleepHours
        );
        
        if (predictionResult.riskPercentage === -1) {
            setError("Sorry, there was an error predicting your burnout risk. Please try again later.");
        } else {
            setResult(predictionResult);
            setView('result');
        }

        setIsLoading(false);
    };

    const handleReset = () => {
        setView('form');
        setResult(null);
        setError(null);
    }
    
    if (view === 'result' && result) {
        const riskColor = result.riskPercentage > 70 ? 'text-red-400' : result.riskPercentage > 35 ? 'text-amber-400' : 'text-emerald-400';
        const barColor = result.riskPercentage > 70 ? 'bg-red-500' : result.riskPercentage > 35 ? 'bg-amber-500' : 'bg-emerald-500';

        return (
            <div className="glass-card p-6 rounded-2xl animate-fadeIn">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-foreground">Predicted Burnout Risk</h3>
                    <button onClick={handleReset} className="flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
                        <ArrowLeft className="h-4 w-4" /> Back
                    </button>
                </div>
                <div className="text-center mb-8">
                    <p className={`text-7xl font-bold ${riskColor}`}>{result.riskPercentage}%</p>
                </div>
                <div>
                    <h4 className="font-bold text-foreground mb-4">Factor Contribution Breakdown (XAI)</h4>
                    <div className="space-y-4">
                        {result.factors.map(factor => (
                             <div key={factor.name}>
                                <div className="flex justify-between items-center mb-1 text-sm">
                                    <span className="font-medium text-muted-foreground">{factor.name}</span>
                                    <span className="font-semibold text-foreground">{factor.contribution}%</span>
                                </div>
                                <div className="w-full bg-secondary h-2.5 rounded-full">
                                    <div className={`${barColor} h-2.5 rounded-full`} style={{ width: `${factor.contribution}%` }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="glass-card p-6 rounded-2xl">
            <h3 className="text-xl font-bold text-foreground mb-2">Burnout Risk Predictor</h3>
            <p className="text-muted-foreground mb-6">Enter recent averages to predict burnout risk.</p>
            {error && (
                 <div className="bg-red-900/50 border border-red-500/50 p-3 rounded-lg text-center mb-4">
                    <p className="text-sm text-red-300">{error}</p>
                </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                    <SliderInput label="Work Hours" unit="per shift" value={formData.workHours} min={4} max={18} onChange={(v) => handleInputChange('workHours', v)} icon={Clock} />
                    <SliderInput label="Avg. Heart Rate" unit="bpm" value={formData.heartRate} min={50} max={120} onChange={(v) => handleInputChange('heartRate', v)} icon={Heart} />
                    <SliderInput label="Patients Seen" unit="per shift" value={formData.patientsSeen} min={5} max={40} onChange={(v) => handleInputChange('patientsSeen', v)} icon={Users} />
                    <SliderInput label="Sleep Hours" unit="per night" value={formData.sleepHours} min={3} max={12} onChange={(v) => handleInputChange('sleepHours', v)} icon={Bed} />
                </div>
                <button type="submit" disabled={isLoading} className="w-full mt-6 py-3 px-4 rounded-lg font-semibold text-white bg-primary hover:bg-violet-700 transition-colors disabled:bg-muted flex items-center justify-center gap-2">
                    {isLoading ? <><Loader2 className="animate-spin h-5 w-5" /> Predicting Risk...</> : <><BrainCircuit className="h-5 w-5" /> Predict Burnout Risk</>}
                </button>
            </form>
        </div>
    );
};

export default BurnoutPredictor;