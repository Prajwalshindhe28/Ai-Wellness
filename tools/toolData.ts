export const reframingCards = [
  {
    negativeThought: "I made a mistake, I'm a terrible healthcare provider.",
    prompt: "Everyone makes mistakes. What is a more compassionate way to view this? What did you learn from it?",
  },
  {
    negativeThought: "I can't handle this pressure. I'm going to burn out.",
    prompt: "This is a tough moment, not a permanent state. What is one small thing you can do right now to de-stress?",
  },
  {
    negativeThought: "My patient's family is upset with me. I've failed them.",
    prompt: "Their emotions are valid, but not necessarily a reflection of your care. How can you separate their feelings from your professional actions?",
  },
  {
    negativeThought: "I'll never catch up on all this charting.",
    prompt: "This feeling of being overwhelmed is common. Instead of 'never', what is a realistic goal for the next hour?",
  },
  {
    negativeThought: "I should have done more for that patient.",
    prompt: "Hindsight is 20/20. Based on what you knew at the time, did you do your best? Acknowledge your effort and the limits of your control.",
  },
];

export const emotionData: { [key: string]: { emoji: string; color: string; secondary: string[] } } = {
    Joy: {
        emoji: '😄',
        color: 'text-amber-400',
        secondary: ['Happy', 'Content', 'Pleased', 'Relieved', 'Proud']
    },
    Sadness: {
        emoji: '😢',
        color: 'text-blue-400',
        secondary: ['Disappointed', 'Hurt', 'Lonely', 'Grieving', 'Gloomy']
    },
    Anger: {
        emoji: '😠',
        color: 'text-red-400',
        secondary: ['Frustrated', 'Annoyed', 'Irritated', 'Resentful', 'Exasperated']
    },
    Fear: {
        emoji: '😨',
        color: 'text-purple-400',
        secondary: ['Anxious', 'Worried', 'Stressed', 'Overwhelmed', 'Scared']
    },
    Surprise: {
        emoji: '😲',
        color: 'text-sky-400',
        secondary: ['Shocked', 'Amazed', 'Confused', 'Startled']
    },
    Disgust: {
        emoji: '🤢',
        color: 'text-emerald-400',
        secondary: ['Displeased', 'Revolted', 'Appalled', 'Averse']
    }
};
