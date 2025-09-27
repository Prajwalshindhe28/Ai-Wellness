import React, { useState } from 'react';
import CognitiveReframing from './tools/CognitiveReframing';
import EmotionWheel from './tools/EmotionWheel';
import MoodBooster from './tools/MoodBooster';
import ColorWeave from './tools/minigames/ColorWeave';
import MindfulTap from './tools/minigames/MindfulTap';
import Sudoku from './tools/minigames/Sudoku';
import MiniCrosswords from './tools/minigames/MiniCrosswords';

import { BrainCircuit, MessageSquareQuote, Smile, Sparkles, Puzzle, ArrowLeft, GitFork, Hand, Calculator, FileText } from 'lucide-react';
import { StressDataHook } from '../types';

type View = 'main' | 'games' | 'mood_booster' | 'reframing' | 'emotion_wheel' | 'color_weave' | 'mindful_tap' | 'sudoku' | 'crossword';

interface ToolsProps {
    stressDataHook: StressDataHook;
}

const Tools: React.FC<ToolsProps> = ({ stressDataHook }) => {
    const [view, setView] = useState<View>('main');

    const handleBack = () => {
        if (['color_weave', 'mindful_tap', 'sudoku', 'crossword'].includes(view)) {
            setView('games');
        } else {
            setView('main');
        }
    };
    
    const renderContent = () => {
        switch (view) {
            case 'mood_booster':
                return <MoodBooster onBack={handleBack} />;
            case 'reframing':
                return <CognitiveReframing onBack={handleBack} />;
            case 'emotion_wheel':
                return <EmotionWheel onBack={handleBack} stressDataHook={stressDataHook} />;
            case 'color_weave':
                return <ColorWeave onBack={handleBack} />;
            case 'mindful_tap':
                return <MindfulTap onBack={handleBack} />;
            case 'sudoku':
                return <Sudoku onBack={handleBack} />;
            case 'crossword':
                return <MiniCrosswords onBack={handleBack} />;
            case 'games':
                return <MiniGamesView onSelectGame={(game) => setView(game as View)} onBack={() => setView('main')} />;
            default:
                return <MainView onSelect={(tool) => setView(tool as View)} />;
        }
    };

    return <div className="animate-fadeIn h-full">{renderContent()}</div>;
};

const MainView = ({ onSelect }: { onSelect: (view: View) => void }) => (
    <div className="space-y-6">
        <div className="flex items-center gap-4">
            <BrainCircuit className="h-10 w-10 text-primary" />
            <div>
                <h2 className="text-3xl font-bold">Wellness Tools</h2>
                <p className="text-muted-foreground">Interactive exercises to build resilience and awareness.</p>
            </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
            <ToolCard
                title="Mood Booster"
                description="Find a spark of positivity with inspirational quotes and gratitude prompts."
                icon={Sparkles}
                onClick={() => onSelect('mood_booster')}
            />
            <ToolCard
                title="Mini Games"
                description="Take a light cognitive break with relaxing games like the Breathing Orb."
                icon={Puzzle}
                onClick={() => onSelect('games')}
            />
            <ToolCard
                title="Cognitive Reframing"
                description="Challenge negative thoughts and find a more balanced perspective."
                icon={MessageSquareQuote}
                onClick={() => onSelect('reframing')}
            />
            <ToolCard
                title="Emotion Wheel"
                description="Identify and log your emotions to build self-awareness."
                icon={Smile}
                onClick={() => onSelect('emotion_wheel')}
            />
        </div>
    </div>
);

const MiniGamesView = ({ onSelectGame, onBack }: { onSelectGame: (game: string) => void, onBack: () => void }) => (
     <div className="space-y-6">
        <button onClick={onBack} className="font-semibold text-primary hover:text-violet-300 transition-colors flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to Tools
        </button>
        <div className="flex items-center gap-4">
            <Puzzle className="h-10 w-10 text-primary" />
            <div>
                <h2 className="text-3xl font-bold">Mini Games</h2>
                <p className="text-muted-foreground">Take a light cognitive break to relax and refocus.</p>
            </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <GameCard
                title="Color Weave"
                description="A relaxing puzzle where you untangle intersecting lines by moving the nodes."
                icon={GitFork}
                onClick={() => onSelectGame('color_weave')}
            />
            <GameCard
                title="Mindful Tap"
                description="A gentle focus game. Tap the dots as they appear on screen to stay in the present moment."
                icon={Hand}
                onClick={() => onSelectGame('mindful_tap')}
            />
            <GameCard
                title="Sudoku"
                description="A classic number puzzle to strengthen logical thinking and offer a mindful break."
                icon={Calculator}
                onClick={() => onSelectGame('sudoku')}
            />
            <GameCard
                title="Mini Crossword"
                description="A short word puzzle to refresh memory and provide enjoyable mental engagement."
                icon={FileText}
                onClick={() => onSelectGame('crossword')}
            />
        </div>
    </div>
);


const ToolCard = ({ title, description, icon: Icon, onClick }: { title: string, description: string, icon: React.ElementType, onClick: () => void }) => (
    <button
        onClick={onClick}
        className="glass-card p-6 rounded-2xl text-left w-full h-full flex flex-col items-start"
    >
        <div className="mb-4 rounded-full p-3 w-max bg-primary/20 text-primary">
            <Icon className="h-8 w-8" />
        </div>
        <h3 className="text-xl font-bold text-foreground mb-2">{title}</h3>
        <p className="text-muted-foreground flex-1">{description}</p>
        <span className="mt-4 text-sm font-semibold text-primary">Open Tool &rarr;</span>
    </button>
);

const GameCard = ({ title, description, icon: Icon, onClick }: { title: string, description: string, icon: React.ElementType, onClick: () => void }) => (
    <button
        onClick={onClick}
        className="glass-card p-6 rounded-2xl text-left w-full h-full flex flex-col items-start"
    >
        <div className="mb-4 rounded-full p-3 w-max bg-primary/20 text-primary">
            <Icon className="h-8 w-8" />
        </div>
        <h3 className="text-xl font-bold text-foreground mb-2">{title}</h3>
        <p className="text-muted-foreground flex-1">{description}</p>
        <span className="mt-4 text-sm font-semibold text-primary">Play Game &rarr;</span>
    </button>
);


export default Tools;