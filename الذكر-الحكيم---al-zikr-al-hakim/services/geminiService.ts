import { AppLanguage, ChatMessage } from "../types";

export const getTafsirForVerse = async (
  verseKey: string, 
  verseText: string, 
  language: AppLanguage = AppLanguage.ENG
): Promise<string> => {
  try {
    const response = await fetch("/api/tafsir", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ verseKey, verseText, language })
    });
    if (!response.ok) throw new Error("Failed to fetch tafsir");
    const data = await response.json();
    return data.tafsir || "Could not generate explanation at this time.";
  } catch (error) {
    console.error("Client API Error:", error);
    return "Sorry, I am unable to retrieve the Tafsir right now. Please try again later.";
  }
};

export const getChatResponse = async (
  history: ChatMessage[], 
  message: string, 
  language: AppLanguage = AppLanguage.ENG
): Promise<string> => {
  try {
    // Convert client side ChatMessage to format the backend expects
    const formattedHistory = history.map(h => ({
      role: h.role === "model" ? "model" : "user",
      content: h.content
    }));

    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ history: formattedHistory, message, language })
    });
    if (!response.ok) throw new Error("Failed to fetch chat response");
    const data = await response.json();
    return data.response || "I didn't get that.";
  } catch (error) {
    console.error("Client Chat Error:", error);
    return "I encountered an error while processing your request.";
  }
};
