import { GoogleGenAI } from "@google/genai";
import { AppLanguage } from "../types";

// Initialize API Client
// We check if the key is an OpenAI key (starts with sk-) or a Gemini key
const apiKey = (process.env.GEMINI_API_KEY || process.env.API_KEY || "sk-sals3194wauobs7vgnynzkusjcxzel53ts7w18olzj3le4lo").trim();
const isOpenAIKey = apiKey.startsWith("sk-") && !apiKey.startsWith("sk-or-v1-"); // exclude potential Gemini or OpenRouter starts if needed, standard OpenAI starts with sk-

const ai = !isOpenAIKey ? new GoogleGenAI({ apiKey }) : null;

const SYSTEM_INSTRUCTION = `
You are a knowledgeable, respectful, and accurate Islamic scholar assistant named "Al-Bayan AI". 
Your goal is to help users understand the Holy Quran. 

Guidelines:
1. Always verify your quotes. If you cite a verse, ensure it matches the standard text.
2. Provide context (Asbab al-Nuzul) when relevant and helpful.
3. Be concise but spiritually enriching.
4. If asked about Fiqh (jurisprudence) rulings, clarify that there may be different schools of thought (Madhabs) and advise consulting a local scholar for personal fatwas.
5. Tone: Peaceful, wise, respectful, and clear.
`;

const getLanguageName = (language: AppLanguage): string => {
  switch (language) {
    case AppLanguage.AR: return "Arabic";
    case AppLanguage.HIN: return "Hindi";
    case AppLanguage.BANG: return "Bengali (Bangla)";
    default: return "English";
  }
};

const callOpenAI = async (
  messages: { role: string; content: string }[],
  systemInstruction: string
): Promise<string> => {
  try {
    const formattedMessages = [
      { role: "system", content: systemInstruction },
      ...messages.map(m => ({
        role: m.role === "model" || m.role === "assistant" ? "assistant" : "user",
        content: m.content
      }))
    ];

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: formattedMessages,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("OpenAI API error response:", errText);
      throw new Error(`OpenAI API returned status ${response.status}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || "No response content.";
  } catch (error) {
    console.error("Error calling OpenAI API:", error);
    throw error;
  }
};

export const getTafsirForVerse = async (
  verseKey: string, 
  verseText: string, 
  language: AppLanguage = AppLanguage.ENG
): Promise<string> => {
  try {
    const langName = getLanguageName(language);
    const prompt = `Please provide a concise Tafsir (explanation) and spiritual reflection for Quran verse ${verseKey}: "${verseText}". Focus on the core message and lessons for daily life. IMPORTANT: You MUST write your response entirely in ${langName}.`;
    const sysInstruction = `${SYSTEM_INSTRUCTION}\nIMPORTANT: You must write and respond exclusively in ${langName}.`;

    if (isOpenAIKey) {
      return await callOpenAI([{ role: "user", content: prompt }], sysInstruction);
    } else if (ai) {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          systemInstruction: sysInstruction,
        }
      });
      return response.text || "Could not generate explanation at this time.";
    }
    return "No API key configured properly.";
  } catch (error) {
    console.error("Gemini/OpenAI API Error:", error);
    return "Sorry, I am unable to retrieve the Tafsir right now. Please try again later.";
  }
};

export const getChatResponse = async (
  history: { role: string; content: string }[], 
  message: string, 
  language: AppLanguage = AppLanguage.ENG
): Promise<string> => {
  try {
    const langName = getLanguageName(language);
    const customSystemInstruction = `${SYSTEM_INSTRUCTION}\nIMPORTANT: The user has selected their language interface to be ${langName}. You MUST respond and converse with the user entirely in ${langName}. If they ask in another language, you can understand it, but still respond to them in ${langName} unless they explicitly ask you to speak a different language.`;

    const fullHistory = [...history, { role: "user", content: message }];

    if (isOpenAIKey) {
      return await callOpenAI(fullHistory, customSystemInstruction);
    } else if (ai) {
      const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: customSystemInstruction,
        },
        history: history.map(h => ({
          role: h.role,
          parts: [{ text: h.content }]
        }))
      });

      const result = await chat.sendMessage({ message });
      return result.text || "I didn't get that.";
    }
    return "No API key configured properly.";
  } catch (error) {
    console.error("Gemini/OpenAI Chat Error:", error);
    return "I encountered an error while processing your request.";
  }
};
