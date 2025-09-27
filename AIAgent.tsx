import React, { useState } from 'react';
// Fix: Import 'TrendingUp' icon from 'lucide-react' to fix reference errors.
import { FlaskConical, Loader2, BrainCircuit, Thermometer, Footprints, Info, AlertTriangle, Languages, FileText, TrendingUp } from 'lucide-react';
import { getStressPrediction, translateMedicalText, generateDischargeInstructions, type DischargeInstructionsResult } from '../services/geminiService';

type AgentView = 'translator' | 'discharge' | 'prediction';

const LANGUAGES = [
  'English', 'Spanish', 'French', 'German', 'Mandarin', 'Hindi', 'Arabic', 
  'Portuguese', 'Russian', 'Japanese', 'Kannada', 'Tamil', 'Telugu'
];

// Main Component
const AIAgent: React.FC = () => {
    const [activeView, setActiveView] = useState<AgentView>('translator');

    const TabButton = ({ view, label, icon: Icon }: { view: AgentView; label: string; icon: React.ElementType }) => (
        <button
            onClick={() => setActiveView(view)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
                activeView === view
                    ? 'border-b-2 border-primary text-primary'
                    : 'border-b-2 border-transparent text-muted-foreground hover:text-foreground'
            }`}
        >
            <Icon className="h-5 w-5" />
            {label}
        </button>
    );

    return (
        <div className="max-w-5xl mx-auto space-y-6 animate-fadeIn">
            <div className="flex border-b border-border">
                <TabButton view="translator" label="AI Medical Translator" icon={Languages} />
                <TabButton view="discharge" label="Discharge Instructions" icon={FileText} />
                <TabButton view="prediction" label="Stress Prediction" icon={FlaskConical} />
            </div>

            <div className="p-1">
                {activeView === 'translator' && <MedicalTranslator />}
                {activeView === 'discharge' && <DischargeInstructions />}
                {activeView === 'prediction' && <StressPredictor />}
            </div>
        </div>
    );
};


// 1. Medical Translator Component
const MedicalTranslator = () => {
    const [sourceLang, setSourceLang] = useState('English');
    const [targetLang, setTargetLang] = useState('Spanish');
    const [inputText, setInputText] = useState('');
    const [translatedText, setTranslatedText] = useState('');
    const [simplify, setSimplify] = useState(true);
    const [isLoading, setIsLoading] = useState(false);

    const handleTranslate = async () => {
        if (!inputText.trim()) return;
        setIsLoading(true);
        setTranslatedText('');
        const result = await translateMedicalText(inputText, sourceLang, targetLang, simplify);
        setTranslatedText(result);
        setIsLoading(false);
    };

    return (
        <div className="glass-card p-6 rounded-2xl">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">AI Medical Translator</h2>
                <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-muted-foreground">Simplify for Patient</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={simplify} onChange={() => setSimplify(!simplify)} className="sr-only peer" />
                        <div className="w-11 h-6 bg-secondary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Healthcare Worker Side */}
                <div className="bg-secondary/50 p-4 rounded-xl space-y-3 flex flex-col">
                    <label className="font-semibold text-foreground">Healthcare Worker</label>
                    <select value={sourceLang} onChange={(e) => setSourceLang(e.target.value)} className="w-full py-2 px-3 bg-background rounded-lg focus:outline-none focus:ring-2 focus:ring-primary border border-border">
                        {LANGUAGES.map(lang => <option key={lang} value={lang}>{lang}</option>)}
                    </select>
                    <textarea
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Enter text to translate..."
                        className="w-full flex-1 p-3 text-sm bg-background rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary border border-transparent min-h-[150px]"
                    />
                    <button onClick={handleTranslate} disabled={isLoading} className="w-full py-2.5 px-4 rounded-lg font-semibold text-white bg-primary hover:bg-violet-700 transition-colors disabled:bg-muted flex items-center justify-center gap-2">
                        {isLoading ? <Loader2 className="animate-spin h-5 w-5" /> : 'Translate'}
                    </button>
                </div>
                {/* Patient Side */}
                <div className="bg-secondary/50 p-4 rounded-xl space-y-3 flex flex-col">
                    <label className="font-semibold text-foreground">Patient</label>
                    <select value={targetLang} onChange={(e) => setTargetLang(e.target.value)} className="w-full py-2 px-3 bg-background rounded-lg focus:outline-none focus:ring-2 focus:ring-primary border border-border">
                        {LANGUAGES.map(lang => <option key={lang} value={lang}>{lang}</option>)}
                    </select>
                    <textarea
                        value={translatedText}
                        readOnly
                        placeholder="Translated text will appear here..."
                        className="w-full flex-1 p-3 text-sm bg-background rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary border border-transparent min-h-[150px]"
                    />
                     <div className="w-full py-2.5 px-4 h-[42px]"></div> {/* Placeholder to align buttons */}
                </div>
            </div>
        </div>
    );
};


// 2. Discharge Instructions Component
const DischargeInstructions = () => {
    const [notes, setNotes] = useState('');
    const [language, setLanguage] = useState('English');
    const [instructions, setInstructions] = useState<DischargeInstructionsResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleGenerate = async () => {
        if(!notes.trim()) return;
        setIsLoading(true);
        setInstructions(null);
        const result = await generateDischargeInstructions(notes, language);
        setInstructions(result);
        setIsLoading(false);
    };

    return (
        <div className="space-y-6">
            <div className="glass-card p-6 rounded-2xl">
                <h2 className="text-2xl font-bold">Patient-Friendly Discharge Instructions</h2>
                <p className="text-muted-foreground mb-4">Automatically generate clear, simplified, and translated instructions from your clinical notes.</p>
                <div className="space-y-4">
                    <div>
                        <label className="font-semibold text-foreground mb-2 block">Clinician's Notes</label>
                        <textarea
                            value={notes}
                            onChange={e => setNotes(e.target.value)}
                            placeholder="e.g., Pt diagnosed with hypertension. Prescribed Lisinopril 10mg QD. F/U in 2 wks. Low sodium diet."
                            className="w-full p-3 text-sm bg-secondary rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary border-border min-h-[100px]"
                        />
                    </div>
                    <div>
                         <label className="font-semibold text-foreground mb-2 block">Patient's Language</label>
                         <select value={language} onChange={e => setLanguage(e.target.value)} className="max-w-xs w-full py-2 px-3 bg-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary border border-border">
                            {LANGUAGES.map(lang => <option key={lang} value={lang}>{lang}</option>)}
                        </select>
                    </div>
                    <button onClick={handleGenerate} disabled={isLoading} className="py-2.5 px-6 rounded-lg font-semibold text-white bg-primary hover:bg-violet-700 transition-colors disabled:bg-muted flex items-center justify-center gap-2">
                        {isLoading ? <><Loader2 className="animate-spin h-5 w-5" /> Generating...</> : 'Generate Instructions'}
                    </button>
                </div>
            </div>

            {(isLoading || instructions) && (
                <div className="glass-card p-6 rounded-2xl animate-fadeIn">
                    <h3 className="text-xl font-bold text-foreground mb-4">Generated Instructions</h3>
                    {isLoading && (
                        <div className="flex items-center justify-center text-muted-foreground h-40">
                             <Loader2 className="animate-spin h-8 w-8 mr-3" />
                             <p>Creating instructions for your patient...</p>
                        </div>
                    )}
                    {instructions && (
                        <div className="space-y-4 text-foreground whitespace-pre-wrap">
                            {instructions.diagnosis === "Error" ? (
                                <p className="text-destructive">There was an error generating the instructions. Please try again.</p>
                            ) : (
                                <>
                                    <div>
                                        <h4 className="font-bold text-lg text-primary">Your Diagnosis</h4>
                                        <p>{instructions.diagnosis}</p>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-lg text-primary">Medications</h4>
                                        <ul className="list-disc list-inside space-y-1">
                                            {instructions.medications.map((med, i) => <li key={i}>{med}</li>)}
                                        </ul>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-lg text-primary">Follow-up</h4>
                                        <p>{instructions.followUp}</p>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-lg text-destructive">When to Seek Help</h4>
                                        <ul className="list-disc list-inside space-y-1">
                                            {instructions.warnings.map((warn, i) => <li key={i}>{warn}</li>)}
                                        </ul>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

// 3. Stress Predictor Component (Original feature)
interface PredictionResult {
    prediction: number; // 0: low, 1: medium, 2: high, -1: error
    explanation: string;
}

const StressPredictor: React.FC = () => {
    const [formData, setFormData] = useState({ humidity: '60', temperature: '75', stepCount: '5000' });
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<PredictionResult | null>(null);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setResult(null);
        
        const predictionResult = await getStressPrediction(
            Number(formData.humidity),
            Number(formData.temperature),
            Number(formData.stepCount)
        );

        setResult(predictionResult);
        setIsLoading(false);
    };

    const ResultCard = ({ result }: { result: PredictionResult }) => {
        if (result.prediction === -1) {
            return (
                <div className="bg-red-900/50 border border-red-500/50 p-6 rounded-2xl text-center animate-fadeIn">
                    <AlertTriangle className="h-12 w-12 text-red-400 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-white mb-2">Prediction Error</h3>
                    <p className="text-red-300">{result.explanation}</p>
                </div>
            )
        }

        const stressLevels = [
            { label: 'Low Stress', color: 'emerald', icon: <TrendingUp /> },
            { label: 'Medium Stress', color: 'amber', icon: <TrendingUp /> },
            { label: 'High Stress', color: 'red', icon: <TrendingUp /> },
        ];
        const levelInfo = stressLevels[result.prediction];

        const colorClasses = {
            emerald: { bg: 'bg-emerald-900/50', border: 'border-emerald-500/50', text: 'text-emerald-400' },
            amber: { bg: 'bg-amber-900/50', border: 'border-amber-500/50', text: 'text-amber-400' },
            red: { bg: 'bg-red-900/50', border: 'border-red-500/50', text: 'text-red-400' },
        }
        
        const classes = colorClasses[levelInfo.color as keyof typeof colorClasses];

        return (
            <div className={`${classes.bg} border ${classes.border} p-6 rounded-2xl animate-fadeIn`}>
                <h3 className="text-lg font-semibold text-gray-300 mb-4">Prediction Result</h3>
                <div className="text-center mb-4">
                    <p className={`text-5xl font-bold ${classes.text}`}>{levelInfo.label}</p>
                </div>
                <p className="text-gray-300 leading-relaxed">{result.explanation}</p>
            </div>
        )
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-card p-6 rounded-2xl">
                <h3 className="text-xl font-bold mb-4">Input Data</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="text-sm font-medium text-muted-foreground flex items-center gap-2"><Thermometer className="h-4 w-4" />Humidity (%)</label>
                        <input type="number" name="humidity" value={formData.humidity} onChange={handleInputChange} className="w-full mt-1 py-2 px-3 bg-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary border border-border" />
                    </div>
                    <div>
                        <label className="text-sm font-medium text-muted-foreground flex items-center gap-2"><Thermometer className="h-4 w-4" />Temperature (°F)</label>
                        <input type="number" name="temperature" value={formData.temperature} onChange={handleInputChange} className="w-full mt-1 py-2 px-3 bg-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary border border-border" />
                    </div>
                    <div>
                        <label className="text-sm font-medium text-muted-foreground flex items-center gap-2"><Footprints className="h-4 w-4" />Step Count</label>
                        <input type="number" name="stepCount" value={formData.stepCount} onChange={handleInputChange} className="w-full mt-1 py-2 px-3 bg-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary border border-border" />
                    </div>
                    <button type="submit" disabled={isLoading} className="w-full py-3 px-4 rounded-lg font-semibold text-white bg-primary hover:bg-violet-700 transition-colors disabled:bg-muted flex items-center justify-center gap-2">
                        {isLoading ? <><Loader2 className="animate-spin h-5 w-5" /> Predicting...</> : <><BrainCircuit className="h-5 w-5" /> Predict Stress</>}
                    </button>
                </form>
            </div>

            <div className="flex flex-col gap-6">
                {result && <ResultCard result={result} />}

                <div className="glass-card p-6 rounded-2xl">
                     <h3 className="text-lg font-semibold text-gray-300 mb-2 flex items-center gap-2"><Info className="h-5 w-5 text-primary" /> How It Works</h3>
                     <p className="text-sm text-muted-foreground">This AI agent simulates a machine learning model. Based on patterns from thousands of data points, it's determined that:</p>
                     <ul className="text-sm text-muted-foreground list-disc list-inside mt-2 space-y-1">
                        <li><span className="font-semibold text-foreground">Temperature & Humidity</span> are strong indicators of physical discomfort, which correlates with stress.</li>
                        <li><span className="font-semibold text-foreground">Step Count</span> provides context on physical activity, which can influence stress both positively and negatively.</li>
                     </ul>
                </div>
            </div>
        </div>
    );
};


export default AIAgent;