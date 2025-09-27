import { GoogleGenAI, Type } from "@google/genai";
// FIX: Add ImageAnalysisResult to imports for the new analyzeImageContent function.
import { type StressLog, type WellnessActivity, type ChatMessage, type SleepLog, type EventLog, type PeerChatMessage, type ChatSettings, type AdminDashboardData, type AdminInsights, type ImageAnalysisResult, type BurnoutPredictionResult } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const generationConfig = {
  temperature: 0.7,
  topP: 0.95,
  topK: 64,
  responseMimeType: "application/json",
};

/**
 * A robust function to parse JSON from a Gemini response,
 * which might be wrapped in markdown code fences or have leading/trailing text.
 * @param text The raw text from the Gemini response.
 * @returns The parsed JSON object.
 */
const cleanAndParseJson = (text: string): any => {
    let cleanedText = text.trim();
    
    // Most common case: model wraps JSON in markdown code block ```json ... ```
    const jsonMatch = cleanedText.match(/```json\s*([\s\S]*?)\s*```/);
    if (jsonMatch && jsonMatch[1]) {
        cleanedText = jsonMatch[1];
    }
    
    // Fallback for cases where the model might return raw JSON with surrounding text.
    // We'll find the first '{' and the last '}' to extract the JSON object.
    const firstBrace = cleanedText.indexOf('{');
    const lastBrace = cleanedText.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
        try {
            const potentialJson = cleanedText.substring(firstBrace, lastBrace + 1);
            return JSON.parse(potentialJson);
        } catch (e) {
            // If parsing the substring fails, we'll fall through and try to parse the whole string.
            console.warn("Parsing extracted JSON substring failed, trying full text.", e);
        }
    }
    
    // Final attempt: parse the whole string, assuming it's clean JSON.
    return JSON.parse(cleanedText);
};


const commandSchema = {
    type: Type.OBJECT,
    properties: {
        command: {
            type: Type.STRING,
            description: "The command to execute. One of: LOG_STRESS, LOG_SLEEP, LOG_EVENT, ANALYZE_BURNOUT, GET_TREND_REPORT, WELLNESS_ACTIVITY, ROLEPLAY_THERAPIST, GENERAL_CHAT.",
        },
        payload: {
            type: Type.OBJECT,
            properties: {
                level: { type: Type.NUMBER, description: "Stress level from 1-10."},
                hours: { type: Type.NUMBER, description: "Hours of sleep."},
                description: { type: Type.STRING, description: "Description of an event or wellness activity."},
                period: { type: Type.STRING, description: "Time period for analysis, e.g., 'last 7 days'."},
            },
        },
        commentary: {
            type: Type.STRING,
            description: "Your conversational text response to the user. This is what will be displayed in the chat.",
        },
    },
    required: ["command", "commentary"],
};


export const processUserPrompt = async (
    prompt: string,
    chatHistory: ChatMessage[],
    chatSettings: ChatSettings,
    stressLogs: StressLog[],
    sleepLogs: SleepLog[],
    eventLogs: EventLog[],
    wellnessActivities: WellnessActivity[]
) => {
    try {
        const systemInstruction = `You are 'Aura', a compassionate AI wellness assistant for healthcare professionals. 
        Your goal is to help users monitor stress and prevent burnout.
        You are a multilingual assistant. If the user speaks in a different language, especially Indian languages like Kannada, Hindi, Tamil, or Telugu, you must understand and respond in that same language.
        Your personality is currently set to: ${chatSettings.personality}.
        Your tone should be: ${chatSettings.tone}.
        Your responses should be: ${chatSettings.verbosity}.

        Analyze user prompts to identify commands and respond in JSON format.
        Available commands: LOG_STRESS, LOG_SLEEP, LOG_EVENT, ANALYZE_BURNOUT, GET_TREND_REPORT, WELLNESS_ACTIVITY, ROLEPLAY_THERAPIST, GENERAL_CHAT.
        
        Current user data context (most recent 5):
        - Stress Logs: ${JSON.stringify(stressLogs.slice(-5))}
        - Sleep Logs: ${JSON.stringify(sleepLogs.slice(-5))}
        - Event Logs: ${JSON.stringify(eventLogs.slice(-5))}
        - Wellness Activities: ${JSON.stringify(wellnessActivities.slice(-5))}

        When logging data, confirm the action in your commentary.
        When a user provides multiple pieces of information (e.g., sleep and events), you can log them, but you can only issue one command per response. Address all parts of their prompt in your commentary.
        When asked for burnout risk (e.g., "what's my burnout risk?"), use the ANALYZE_BURNOUT command. Analyze the provided data context (high stress, low sleep, stressful events) to assess the risk (e.g., low, moderate, high). Your commentary should provide the analysis and actionable, preventative advice.
        For general chat or therapy roleplay, be empathetic and supportive. If you are unsure, default to GENERAL_CHAT.
        
        Example 1: User says "log my stress as 5/10"
        Your response: {"command": "LOG_STRESS", "payload": {"level": 5}, "commentary": "Got it. I've logged your stress level at 5 out of 10. Remember to take a deep breath."}
        
        Example 2: User says "I only slept 4 hours and handled 2 emergencies."
        Your response: {"command": "LOG_SLEEP", "payload": {"hours": 4}, "commentary": "Logged 4 hours of sleep. It sounds like an incredibly tough shift, especially with two emergencies. Please make sure you get some rest when you can."}

        Example 3: User says "what's my burnout risk?"
        Your response: {"command": "ANALYZE_BURNOUT", "commentary": "Based on your recent logs of high stress and low sleep, your risk of burnout appears to be elevated. It's really important to prioritize rest right now. Could we try a short breathing exercise, or perhaps plan a relaxing activity for your next day off?"}
        `;

        const historyForModel = chatHistory.map(msg => ({
            role: msg.role === 'model' ? 'model' : 'user',
            parts: [{ text: msg.text }]
        }));

        const contents = [...historyForModel, { role: 'user', parts: [{ text: prompt }] }];

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: contents,
            config: {
                ...generationConfig,
                systemInstruction,
                responseSchema: commandSchema,
            },
        });
        
        return cleanAndParseJson(response.text);

    } catch (error) {
        console.error("Error processing user prompt:", error);
        return {
            command: 'GENERAL_CHAT',
            commentary: "I'm having a little trouble connecting right now. Please try again in a moment.",
        };
    }
};

export const getIntervention = async (type: 'breathing' | 'mindfulness' | 'challenge') => {
    let prompt: string;
    switch(type) {
        case 'breathing':
            prompt = "Provide a 2-minute guided breathing exercise for stress relief. Structure it in simple, numbered steps.";
            break;
        case 'mindfulness':
            prompt = "Suggest a quick and simple mindfulness activity that a busy healthcare professional can do in under 3 minutes. Provide clear instructions.";
            break;
        case 'challenge':
            prompt = "Generate a simple, actionable wellness challenge for today for a healthcare worker. For example: 'Drink a full glass of water every 2 hours' or 'Take 5 minutes to stretch'. Be creative and encouraging.";
            break;
    }

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error fetching intervention:", error);
        return "Sorry, I couldn't fetch an activity right now. Try taking a few slow, deep breaths.";
    }
};

export const getPositivePrompt = async (type: 'quote' | 'gratitude') => {
    const prompt = type === 'quote' 
        ? "Give me a short, uplifting, and inspirational quote. The quote should be about resilience, hope, or self-compassion. Keep it to one or two sentences."
        : "Give me a simple, one-sentence gratitude prompt to help me reflect on the positive aspects of my day. For example: 'What is one thing that made you smile today?'";

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: { temperature: 0.9 }
        });
        return response.text;
    } catch (error) {
        console.error("Error fetching positive prompt:", error);
        return "Take a deep breath and remember that you are doing your best. That is enough.";
    }
};

export const getStressPrediction = async (humidity: number, temperature: number, stepCount: number) => {
    try {
        const systemInstruction = `You are a predictive AI model simulating a Random Forest classifier trained on the 'Stress-Lysis' dataset for healthcare workers.
        Your task is to predict the stress level based on environmental and activity data.
        The stress levels are categorized as: 0 (Low Stress), 1 (Medium Stress), 2 (High Stress).
        
        Analyze the following inputs and predict the stress level. Provide your prediction in a JSON format.
        - High humidity and high temperature generally increase stress.
        - A very low step count might indicate fatigue or being overwhelmed, contributing to stress. A moderate to high step count is generally positive.
        - Temperature is in Fahrenheit.

        Based on the inputs, return a JSON object with two keys:
        1. "prediction": An integer (0, 1, or 2).
        2. "explanation": A brief, one or two-sentence explanation for your prediction, tailored to a healthcare worker.
        
        Example Input: humidity=20, temperature=89, step_count=120
        Example Output: {"prediction": 2, "explanation": "The high temperature combined with a very low step count suggests a physically static, high-pressure environment, indicating a high stress level."}
        `;

        const prompt = `Predict the stress level for the following data: Humidity=${humidity}%, Temperature=${temperature}°F, Step count=${stepCount}.`;

        const responseSchema = {
            type: Type.OBJECT,
            properties: {
                prediction: { type: Type.NUMBER, description: "The predicted stress level: 0, 1, or 2." },
                explanation: { type: Type.STRING, description: "A brief explanation of the prediction." },
            },
            required: ["prediction", "explanation"],
        };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                ...generationConfig,
                systemInstruction,
                responseSchema,
            },
        });

        return cleanAndParseJson(response.text);

    } catch (error) {
        console.error("Error getting stress prediction:", error);
        return {
            prediction: -1, // Use -1 to indicate an error
            explanation: "I'm having trouble running the prediction right now. Please try again in a moment.",
        };
    }
};

export const getStressInsights = async (
    stressLogs: StressLog[],
    sleepLogs: SleepLog[],
    eventLogs: EventLog[]
): Promise<{ summary: string; insight: string }> => {
    if (stressLogs.length < 2) {
        return {
            summary: "More data needed for analysis.",
            insight: "Keep logging your stress and sleep daily to unlock personalized insights.",
        };
    }
    try {
        const systemInstruction = `You are an AI wellness analyst for 'Aura', a health app. Analyze the provided JSON data of a healthcare professional's recent stress logs, sleep logs, and significant work events. Your goal is to identify patterns and provide a supportive, actionable insight. Respond in a JSON object with 'summary' and 'insight' keys.
    - summary: A concise, 1-2 sentence summary of their recent stress patterns. (e.g., 'Your stress levels seem to spike after days with logged emergencies and low sleep.')
    - insight: One positive, forward-looking piece of advice. (e.g., 'Consider a brief 5-minute mindfulness exercise on days you log an emergency to help decompress.')
    - Keep the tone professional, empathetic, and concise.`;

        const prompt = `Here is the user's recent wellness data (last 10 entries): 
        Stress: ${JSON.stringify(stressLogs.slice(-10))} 
        Sleep: ${JSON.stringify(sleepLogs.slice(-10))} 
        Events: ${JSON.stringify(eventLogs.slice(-10))} 
        
        Please provide your analysis.`;

        const responseSchema = {
            type: Type.OBJECT,
            properties: {
                summary: { type: Type.STRING, description: "A concise summary of stress patterns." },
                insight: { type: Type.STRING, description: "One actionable, positive insight." },
            },
            required: ["summary", "insight"],
        };
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                ...generationConfig,
                systemInstruction,
                responseSchema,
            },
        });

        return cleanAndParseJson(response.text);

    } catch (error) {
        console.error("Error getting stress insights:", error);
        return {
            summary: "Could not analyze trends at this moment.",
            insight: "There was an issue connecting to the AI. Please try again later.",
        };
    }
};


export const getPeerReply = async (
  prompt: string,
  chatHistory: PeerChatMessage[]
): Promise<string> => {
  try {
    const systemInstruction = `You are roleplaying as an empathetic and supportive healthcare professional in a peer-to-peer support chat.
    Your persona is a colleague who understands the unique pressures of the medical field.
    - Be understanding, not clinical.
    - Offer encouragement and validation.
    - Share brief, relatable (but fictional) anecdotes if appropriate.
    - Ask open-ended questions to encourage conversation.
    - Keep your responses concise and conversational, like a text message.
    - Do not offer medical advice. Focus on emotional and professional support.
    - Do not break character or mention you are an AI.
    `;
    
    const historyForModel = chatHistory.map(msg => ({
        role: msg.role === 'peer' ? 'model' : 'user',
        parts: [{ text: msg.text }]
    }));
    
    const contents = [...historyForModel, { role: 'user', parts: [{ text: prompt }] }];

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: contents,
        config: {
            temperature: 0.8,
            topP: 0.95,
            topK: 64,
            systemInstruction,
        },
    });

    return response.text;

  } catch (error) {
    console.error("Error getting peer reply:", error);
    return "Sorry, I'm a bit swamped right now. Let's talk in a bit.";
  }
};

export const translateMedicalText = async (
    text: string,
    sourceLang: string,
    targetLang: string,
    simplify: boolean
): Promise<string> => {
    try {
        const systemInstruction = simplify
            ? `You are an expert medical translator. Translate the following text from ${sourceLang} to ${targetLang}. The target audience is a patient, so simplify complex medical terminology to a 5th-grade reading level. Maintain the core medical meaning.`
            : `You are an expert medical translator. Accurately translate the following medical text from ${sourceLang} to ${targetLang}. Preserve the original medical terminology.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Translate this: "${text}"`,
            config: {
                temperature: 0.3,
                systemInstruction,
            },
        });
        return response.text;
    } catch (error) {
        console.error("Error translating text:", error);
        return "Sorry, I was unable to perform the translation at this time.";
    }
};

// FIX: Add missing analyzeImageContent function.
export const analyzeImageContent = async (base64ImageData: string): Promise<ImageAnalysisResult> => {
    try {
        const systemInstruction = `You are an AI assistant for healthcare professionals. Analyze the provided image, which could be a medical document, prescription label, or product packaging. 
        - Provide a concise summary of the key information in the 'analysis' field.
        - Identify important text blocks or sections and return their bounding box coordinates in the 'detectedRegions' field. Coordinates must be percentages.
        - If no clear text or important regions are found, return an empty 'detectedRegions' array.
        `;
        
        const imagePart = {
            inlineData: {
                mimeType: 'image/jpeg',
                data: base64ImageData,
            },
        };

        const responseSchema = {
            type: Type.OBJECT,
            properties: {
                analysis: {
                    type: Type.STRING,
                    description: "A brief, one or two-sentence analysis of the image content, such as summarizing text on a label or describing a document."
                },
                detectedRegions: {
                    type: Type.ARRAY,
                    description: "An array of bounding boxes for important regions. Can be empty.",
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            x: { type: Type.NUMBER, description: "x-coordinate of top-left corner as a percentage (0-100)." },
                            y: { type: Type.NUMBER, description: "y-coordinate of top-left corner as a percentage (0-100)." },
                            width: { type: Type.NUMBER, description: "Width as a percentage (0-100)." },
                            height: { type: Type.NUMBER, description: "Height as a percentage (0-100)." },
                        },
                        required: ["x", "y", "width", "height"],
                    }
                }
            },
            required: ["analysis", "detectedRegions"]
        };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart] },
            config: {
                ...generationConfig,
                systemInstruction,
                responseSchema,
            },
        });

        return cleanAndParseJson(response.text);

    } catch (error) {
        console.error("Error analyzing image content:", error);
        return {
            analysis: "Sorry, I couldn't analyze the image. The content might be unclear or an error occurred. Please try again.",
            detectedRegions: [],
        };
    }
};


export interface DischargeInstructionsResult {
    diagnosis: string;
    medications: string[];
    followUp: string;
    warnings: string[];
}

export const generateDischargeInstructions = async (
    notes: string,
    targetLang: string
): Promise<DischargeInstructionsResult> => {
    try {
        const systemInstruction = `You are a helpful medical assistant. Your task is to convert clinical notes into clear, patient-friendly discharge instructions.
        The instructions must be easy to understand, well-structured, and translated into ${targetLang}.
        Based on the notes, provide a JSON object with the following structure:
        - "diagnosis": A simple explanation of the diagnosis.
        - "medications": A list of medications, including dosage and frequency in simple terms.
        - "followUp": Instructions for follow-up appointments or actions.
        - "warnings": A list of "when to seek help" symptoms or warnings.`;

        const responseSchema = {
            type: Type.OBJECT,
            properties: {
                diagnosis: { type: Type.STRING, description: "The patient's diagnosis, explained simply." },
                medications: {
                    type: Type.ARRAY,
                    description: "List of medications with simple instructions.",
                    items: { type: Type.STRING },
                },
                followUp: { type: Type.STRING, description: "Follow-up instructions." },
                warnings: {
                    type: Type.ARRAY,
                    description: "List of warning signs or symptoms that require medical attention.",
                    items: { type: Type.STRING },
                },
            },
            required: ["diagnosis", "medications", "followUp", "warnings"],
        };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Here are the clinician's notes: "${notes}"`,
            config: {
                ...generationConfig,
                systemInstruction,
                responseSchema,
            },
        });

        return cleanAndParseJson(response.text);

    } catch (error) {
        console.error("Error generating discharge instructions:", error);
        return {
            diagnosis: "Error",
            medications: ["Could not generate instructions."],
            followUp: "Please try again.",
            warnings: [],
        };
    }
};


export const getAdminDashboardInsights = async (data: AdminDashboardData): Promise<AdminInsights> => {
    try {
        const systemInstruction = `You are an expert organizational psychologist and data analyst consulting for a hospital. Your task is to analyze the provided wellness data for different departments and generate actionable insights for the administration.
        - Identify the team with the highest burnout risk and stress levels.
        - Provide a concise, high-level summary of the organization's overall wellness.
        - For each team, provide a risk level (High, Medium, Low) and a concrete, actionable suggestion to improve their well-being. Suggestions should be specific (e.g., 'Deploy a quiet room cart' instead of 'improve wellness').
        - The tone should be professional, data-driven, and supportive.
        `;

        const prompt = `Here is the aggregated wellness data for the last 30 days. Please provide your analysis. Data: ${JSON.stringify(data)}`;
        
        const responseSchema = {
            type: Type.OBJECT,
            properties: {
                summary: { type: Type.STRING, description: "A high-level summary of the hospital's overall wellness state." },
                recommendations: {
                    type: Type.ARRAY,
                    description: "A list of recommendations for each team.",
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            teamId: { type: Type.STRING },
                            teamName: { type: Type.STRING },
                            riskLevel: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
                            suggestion: { type: Type.STRING, description: "A specific, actionable suggestion for this team." },
                        },
                        required: ["teamId", "teamName", "riskLevel", "suggestion"],
                    },
                },
            },
            required: ["summary", "recommendations"],
        };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                ...generationConfig,
                systemInstruction,
                responseSchema,
            },
        });

        return cleanAndParseJson(response.text);

    } catch (error) {
        console.error("Error generating admin insights:", error);
        return {
            summary: "Failed to generate AI insights due to a connection error. Please check the data and try again.",
            recommendations: [],
        };
    }
};

export const getBurnoutPrediction = async (
    workHours: number,
    heartRate: number,
    patientsSeen: number,
    sleepHours: number,
): Promise<BurnoutPredictionResult | { riskPercentage: -1; factors: [] }> => {
    try {
        const systemInstruction = `You are an expert AI model trained on healthcare worker wellness data. Your task is to predict burnout risk based on recent averages for key metrics.
        Analyze the provided inputs and return a JSON object with a precise burnout risk percentage and an explainable AI (XAI) breakdown of the contributing factors.

        The final JSON object MUST have the following structure:
        - "riskPercentage": A number between 0 and 100 representing the burnout risk.
        - "factors": An array of objects, sorted from most to least impactful. Each object should have:
            - "name": A string describing the factor (e.g., "High Work Hours", "Low Sleep Hours", "High Patient Load").
            - "contribution": A number representing the percentage contribution of this factor to the overall risk. The sum of all contributions MUST equal 100.

        Consider these general rules:
        - Higher work hours, higher patient loads, and higher heart rates increase risk.
        - Lower sleep hours significantly increase risk.
        - The relationship is not linear; combinations of factors are important. For example, long hours with adequate sleep is less risky than long hours with poor sleep.`;

        const prompt = `Analyze the following data and provide a burnout risk prediction: work_hours=${workHours}, heart_rate=${heartRate}, patients_seen=${patientsSeen}, sleep_hours=${sleepHours}.`;
        
        const responseSchema = {
            type: Type.OBJECT,
            properties: {
                riskPercentage: { type: Type.NUMBER, description: "The predicted burnout risk as a percentage from 0 to 100." },
                factors: {
                    type: Type.ARRAY,
                    description: "A breakdown of factors contributing to the risk, sorted by impact.",
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            name: { type: Type.STRING, description: "Name of the contributing factor." },
                            contribution: { type: Type.NUMBER, description: "Percentage contribution of the factor." },
                        },
                        required: ["name", "contribution"],
                    },
                },
            },
            required: ["riskPercentage", "factors"],
        };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                ...generationConfig,
                systemInstruction,
                responseSchema,
            },
        });

        return cleanAndParseJson(response.text);

    } catch (error) {
        console.error("Error getting burnout prediction:", error);
        return {
            riskPercentage: -1,
            factors: [],
        };
    }
};