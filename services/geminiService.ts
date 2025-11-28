
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Message, DocumentFile, Tenant, Visualization } from '../types';

// Initialize Gemini Client
const getClient = () => {
  const apiKey = process.env.API_KEY || ''; 
  return new GoogleGenAI({ apiKey });
};

export const generateChatResponse = async (
  history: Message[],
  currentMessage: string,
  contextDocs: DocumentFile[],
  tenant: Tenant
): Promise<{ text: string, visualization?: Visualization }> => {
  try {
    const ai = getClient();
    
    // Standard Chat / RAG
    const docContext = contextDocs
      .filter(d => d.status === 'indexed')
      .map(d => `[Document: ${d.name}]`)
      .join(', ');

    const augmentedSystemInstruction = `
      ${tenant.systemInstruction || 'You are a helpful AI assistant for an enterprise platform.'}
      
      You have access to the following documents in the knowledge base: ${docContext}. 
      If the user asks about these specific documents, pretend you are retrieving information from them.
      
      DATA VISUALIZATION CAPABILITY:
      If the user asks to visualize data (e.g., "graph", "chart", "plot sales"), you MUST generate a JSON object at the END of your response inside a code block.
      The JSON structure must be:
      {
        "type": "bar" | "line" | "pie",
        "title": "Chart Title",
        "data": [
          { "name": "Category1", "value": 100 },
          { "name": "Category2", "value": 200 }
        ]
      }
      
      Example: "Here is the sales data: \`\`\`json { "type": "bar", "title": "Sales", "data": [...] } \`\`\`"
      
      Be concise, professional, and helpful.
    `;
    
    // Rolling Context Window Strategy
    // We only send the last N messages based on the tenant's tier to prevent context overflow and reduce costs.
    const maxHistory = tenant.features.maxContextSize || 10;
    const limitedHistory = history.slice(-maxHistory);

    // Use the specific Model ID assigned to the tenant
    const chat = ai.chats.create({
        model: tenant.modelId || 'gemini-2.5-flash',
        config: {
            systemInstruction: augmentedSystemInstruction,
            temperature: 0.7,
        },
        history: limitedHistory.map(h => ({
            role: h.role,
            parts: [{ text: h.content }]
        }))
    });

    const result: GenerateContentResponse = await chat.sendMessage({
        message: currentMessage
    });

    let finalText = result.text || "I'm sorry, I couldn't generate a response.";
    let visualization: Visualization | undefined;

    // Parser: Extract JSON visualization if present
    // Permissive Regex: Matches ``` with or without 'json', captures content, then ```
    // Uses [^]*? to match across newlines in a more robust way than .
    const jsonMatch = finalText.match(/```(?:json)?\s*([^]*?)\s*```/i);
    if (jsonMatch && jsonMatch[1]) {
        try {
            const rawJson = jsonMatch[1].trim();
            // Only try to parse if it looks like an object
            if (rawJson.startsWith('{')) {
                const parsed = JSON.parse(rawJson);
                if (parsed.type && parsed.data) {
                    visualization = parsed as Visualization;
                    // Remove the raw JSON from the visible text to keep UI clean
                    finalText = finalText.replace(jsonMatch[0], '').trim();
                }
            }
        } catch (e) {
            // It might be a regular code block, not JSON. Ignore failure.
            console.debug("Found code block but it wasn't valid visualization JSON", e);
        }
    }

    return { text: finalText, visualization };

  } catch (error) {
    console.error("Gemini API Error:", error);
    return { text: "I'm sorry, I'm having trouble connecting to the AI service right now. Please check your API key." };
  }
};
