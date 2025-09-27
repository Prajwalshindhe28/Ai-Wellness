import React, { useState } from 'react';
import { ArrowLeft, CheckCircle, Smile } from 'lucide-react';
import { emotionData } from './toolData';
import { StressDataHook } from '../../types';

interface EmotionWheelProps {
  onBack: () => void;
  stressDataHook: StressDataHook;
}

type EmotionStep = 'primary' | 'secondary' | 'intensity' | 'notes' | 'complete';

const EmotionWheel: React.FC<EmotionWheelProps> = ({ onBack, stressDataHook }) => {
    const [step, setStep] = useState<EmotionStep>('primary');
    const [primaryEmotion, setPrimaryEmotion] = useState('');
    const [secondaryEmotion, setSecondaryEmotion] = useState('');
    const [intensity, setIntensity] = useState(5);
    const [notes, setNotes] = useState('');
    
    const { addEmotionJournalEntry } = stressDataHook;

    const handlePrimarySelect = (emotion: string) => {
        setPrimaryEmotion(emotion);
        setStep('secondary');
    };

    const handleSecondarySelect = (emotion: string) => {
        setSecondaryEmotion(emotion);
        setStep('intensity');
    };

    const handleLogEmotion = () => {
        addEmotionJournalEntry({ primaryEmotion, secondaryEmotion, intensity, notes });
        setStep('complete');
    };

    const reset = () => {
        setStep('primary');
        setPrimaryEmotion('');
        setSecondaryEmotion('');
        setIntensity(5);
        setNotes('');
    };

    const renderContent = () => {
        switch (step) {
            case 'primary':
                return (
                    <div>
                        <h3 className="text-xl font-bold text-center mb-6">What's the core emotion you're feeling?</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                            {Object.keys(emotionData).map(emotion => (
                                <button key={emotion} onClick={() => handlePrimarySelect(emotion)} className="p-4 rounded-lg bg-secondary hover:bg-primary hover:text-primary-foreground transition-all duration-200">
                                    <span className={`text-3xl ${emotionData[emotion].color}`}>{emotionData[emotion].emoji}</span>
                                    <p className="font-semibold mt-2">{emotion}</p>
                                </button>
                            ))}
                        </div>
                    </div>
                );
            case 'secondary':
                const secondaryEmotions = emotionData[primaryEmotion]?.secondary || [];
                return (
                     <div>
                        <h3 className="text-xl font-bold text-center mb-6">Can you be more specific?</h3>
                         <div className="flex flex-wrap justify-center gap-3">
                            {secondaryEmotions.map(emotion => (
                                <button key={emotion} onClick={() => handleSecondarySelect(emotion)} className="py-2 px-4 rounded-full bg-secondary hover:bg-primary hover:text-primary-foreground transition-all duration-200 font-medium">
                                    {emotion}
                                </button>
                            ))}
                        </div>
                    </div>
                );
            case 'intensity':
                 return (
                     <div>
                        <h3 className="text-xl font-bold text-center mb-2">How intense is this feeling?</h3>
                        <p className="text-center text-muted-foreground mb-6">({secondaryEmotion})</p>
                        <div className="flex items-center gap-4">
                            <span className="text-sm text-muted-foreground">Low</span>
                            <input type="range" min="1" max="10" value={intensity} onChange={e => setIntensity(Number(e.target.value))} className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary" />
                            <span className="text-sm text-muted-foreground">High</span>
                        </div>
                        <p className="text-center text-4xl font-bold mt-4 text-primary">{intensity}</p>
                        <button onClick={() => setStep('notes')} className="mt-8 w-full py-3 px-4 rounded-lg font-semibold text-white bg-primary hover:bg-violet-700 transition-colors">
                            Continue
                        </button>
                    </div>
                );
            case 'notes':
                return (
                    <div>
                        <h3 className="text-xl font-bold text-center mb-6">Anything specific causing this feeling? (Optional)</h3>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="e.g., A tough conversation with a patient's family..."
                            className="w-full p-3 text-sm bg-secondary rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary border-border h-28"
                        />
                         <button onClick={handleLogEmotion} className="mt-6 w-full py-3 px-4 rounded-lg font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors">
                            Log Emotion
                        </button>
                    </div>
                );
            case 'complete':
                 return (
                    <div className="text-center">
                        <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto mb-4" />
                        <h3 className="text-2xl font-bold text-white mb-2">Emotion Logged</h3>
                        <p className="text-muted-foreground mb-6">Thank you for sharing. Acknowledging your feelings is a powerful step.</p>
                        <button onClick={reset} className="w-full py-3 px-4 rounded-lg font-semibold text-white bg-primary hover:bg-violet-700 transition-colors">
                            Log Another Emotion
                        </button>
                    </div>
                );
        }
    };
    
    return (
        <div className="glass-card h-full rounded-2xl p-4 sm:p-6 flex flex-col animate-fadeIn max-w-2xl mx-auto">
            <button onClick={step === 'primary' ? onBack : () => setStep('primary')} className="self-start mb-4 text-primary hover:text-violet-300 font-semibold transition-colors flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" /> {step === 'primary' ? 'Back to Tools' : 'Start Over'}
            </button>
             <div className="text-center mb-6">
                <Smile className="h-10 w-10 text-primary mx-auto mb-2" />
                <h2 className="text-3xl font-bold">Emotion Wheel</h2>
            </div>
            <div className="flex-1 flex flex-col justify-center">
                {renderContent()}
            </div>
        </div>
    );
};

export default EmotionWheel;
