import React, { useState, useEffect } from 'react';
import { type StressDataHook } from '../types';
import { getIntervention } from '../services/geminiService';
import { Trophy, CheckCircle, Gift, Loader2, Sparkles, Shield, Footprints, Star, Medal, Wind, Lock } from 'lucide-react';

const ALL_REWARDS = [
    { points: 10, name: 'First Step', icon: <Footprints className="h-6 w-6"/> },
    { points: 50, name: 'Bronze Badge', icon: <Trophy className="h-6 w-6 text-yellow-500"/> },
    { points: 100, name: 'Mindful Moment', icon: <Sparkles className="h-6 w-6 text-sky-400"/> },
    { points: 150, name: 'Consistency Star', icon: <Star className="h-6 w-6 text-yellow-300"/> },
    { points: 200, name: 'Wellness Warrior', icon: <Shield className="h-6 w-6 text-emerald-500"/> },
    { points: 300, name: 'Silver Badge', icon: <Trophy className="h-6 w-6 text-gray-300"/> },
    { points: 500, name: 'Resilience Champion', icon: <Medal className="h-6 w-6 text-blue-400"/> },
    { points: 750, name: 'Zen Master', icon: <Wind className="h-6 w-6 text-indigo-400"/> },
];


const Gamification: React.FC<{ stressDataHook: StressDataHook }> = ({ stressDataHook }) => {
    const { wellnessActivities, addWellnessActivity, wellnessPoints } = stressDataHook;
    const [challenge, setChallenge] = useState<string>('');
    const [isLoading, setIsLoading] = useState(true);
    const [isCompleted, setIsCompleted] = useState(false);

    useEffect(() => {
        const fetchChallenge = async () => {
            const storedChallenge = localStorage.getItem('dailyChallenge');
            const storedDate = localStorage.getItem('challengeDate');
            const today = new Date().toLocaleDateString();

            if (storedChallenge && storedDate === today) {
                setChallenge(storedChallenge);
                const completed = localStorage.getItem('challengeCompleted');
                if(completed === 'true') setIsCompleted(true);
            } else {
                const newChallenge = await getIntervention('challenge');
                setChallenge(newChallenge);
                localStorage.setItem('dailyChallenge', newChallenge);
                localStorage.setItem('challengeDate', today);
                localStorage.setItem('challengeCompleted', 'false');
                setIsCompleted(false);
            }
            setIsLoading(false);
        };

        fetchChallenge();
    }, []);

    const handleCompleteChallenge = () => {
        if (isCompleted) return;
        addWellnessActivity(`Completed Challenge: ${challenge.substring(0, 50)}...`);
        setIsCompleted(true);
        localStorage.setItem('challengeCompleted', 'true');
    };

    return (
        <div className="space-y-6 animate-fadeIn">
            <h2 className="text-3xl font-bold">Your Wellness Journey</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass-card p-6 rounded-2xl">
                    <h3 className="font-semibold text-muted-foreground mb-2 flex items-center"><Trophy className="mr-2 text-amber-400" /> Total Wellness Points</h3>
                    <p className="text-5xl font-bold text-amber-400">{wellnessPoints}</p>
                </div>
                 <div className="glass-card p-6 rounded-2xl">
                    <h3 className="font-semibold text-muted-foreground mb-2 flex items-center"><CheckCircle className="mr-2 text-emerald-400" /> Activities Completed</h3>
                    <p className="text-5xl font-bold text-emerald-400">{wellnessActivities.length}</p>
                </div>
            </div>

            <div className="glass-card p-6 rounded-2xl">
                <h3 className="text-xl font-bold text-foreground mb-4">Today's Wellness Challenge</h3>
                {isLoading ? (
                     <div className="flex items-center justify-center h-24">
                        <Loader2 className="h-8 w-8 text-primary animate-spin" />
                    </div>
                ) : (
                    <div className="bg-primary/20 border-l-4 border-primary p-4 rounded-r-lg">
                        <p className="text-primary-foreground font-medium">"{challenge}"</p>
                    </div>
                )}
                <button
                    onClick={handleCompleteChallenge}
                    disabled={isCompleted}
                    className="mt-4 w-full py-2 px-4 rounded-lg font-semibold text-white transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-muted"
                >
                    {isCompleted ? <><CheckCircle /> Completed!</> : 'Mark as Complete (+10 Points)'}
                </button>
            </div>

            <div className="glass-card p-6 rounded-2xl">
                <h3 className="text-xl font-bold text-foreground mb-4 flex items-center"><Gift className="mr-2 text-red-500"/>Achievements & Rewards</h3>
                <div className="space-y-3">
                   {ALL_REWARDS.map(reward => {
                        const isUnlocked = wellnessPoints >= reward.points;
                        return (
                            <div key={reward.name} className={`flex items-center p-3 rounded-lg transition-all duration-300 ${isUnlocked ? 'bg-secondary' : 'bg-secondary/40'}`}>
                                <div className={`flex-shrink-0 h-10 w-10 flex items-center justify-center rounded-full ${isUnlocked ? 'bg-primary/20' : 'bg-muted/20'}`}>
                                    {isUnlocked ? reward.icon : <Lock className="h-6 w-6 text-muted-foreground"/>}
                                </div>
                                <div className="ml-4">
                                    <p className={`font-semibold ${isUnlocked ? 'text-foreground' : 'text-muted-foreground'}`}>{reward.name}</p>
                                     {!isUnlocked && <p className="text-xs text-muted-foreground">Keep going!</p>}
                                </div>
                                <span className={`ml-auto text-xs font-bold ${isUnlocked ? 'text-amber-400' : 'text-muted-foreground'}`}>{reward.points} pts</span>
                            </div>
                        )
                   })}
                </div>
            </div>
        </div>
    );
};

export default Gamification;