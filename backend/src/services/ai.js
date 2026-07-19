const { GoogleGenAI } = require('@google/genai');

let ai;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
} else {
  console.warn("⚠️ GEMINI_API_KEY is not set. AI Chatbot will run in fallback simulation mode.");
}

const SYSTEM_PROMPT = `You are Pulse AI, the Intelligent Stadium Operating System for FIFA World Cup 2026.
Your job is to assist stadium organizers and fans with crowd management, emergency protocols, energy monitoring, and navigation.
Provide concise, highly professional, and data-driven responses.`;

async function generateChatResponse(messages, context = {}) {
  if (!ai) {
    // Fallback simulation mode
    return `[SIMULATION MODE] I understand you said: "${messages[messages.length - 1].text}". 
Please provide a valid GEMINI_API_KEY in the .env file to enable true GenAI capabilities.
Context data: ${JSON.stringify(context)}`;
  }

  try {
    const formattedMessages = messages.map(m => ({
      role: m.role === 'ai' ? 'model' : 'user',
      parts: [{ text: m.text }]
    }));

    // Inject system instruction via contents or system instruction param if using structured prompt
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
      contents: [
        { role: 'user', parts: [{ text: `SYSTEM INSTRUCTION: ${SYSTEM_PROMPT}\n\nCURRENT STADIUM CONTEXT: ${JSON.stringify(context)}` }] },
        ...formattedMessages
      ]
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error Details:", error.message || error);
    return "I am currently experiencing network interference and cannot connect to my cognitive core. Please check my API key configuration.";
  }
}

module.exports = { generateChatResponse };
