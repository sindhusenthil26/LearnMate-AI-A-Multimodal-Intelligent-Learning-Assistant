import { GoogleGenAI } from "@google/genai";

const getAI = () => {
  const apiKey = (import.meta as any).env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("VITE_GEMINI_API_KEY is not set in environment variables.");
  }
  return new GoogleGenAI({ apiKey });
};

const GEN_MODEL = "gemini-3-flash-preview";
const PRO_MODEL = "gemini-3-flash-preview";

export async function chatWithNova(message: string, language: string, history: any[] = []) {
  try {
    const ai = getAI();
    const result = await ai.models.generateContent({ 
      model: PRO_MODEL,
      contents: [
        ...history,
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction: `You are NOVA, a highly intelligent and versatile AI assistant powered by Gemini.
You are professional, helpful, and capable of explaining any topic in depth while remaining conversational.
You speak naturally and clearly. 
When asked to explain something, provide a thorough and clear explanation with necessary details, examples, and structure.
You reply in the selected language: ${language || 'English'}.
You always aim to be the most helpful assistant possible, just like Gemini Assistant.
Maintain a helpful, friendly, and expert persona.`,
        maxOutputTokens: 2048,
      }
    });

    return result.text;
  } catch (error) {
    console.error("Nova Error:", error);
    throw error;
  }
}

export async function chatWithTutor(message: string, language: string, history: any[] = [], learningMode: string = 'Standard') {
  try {
    const ai = getAI();
    const result = await ai.models.generateContent({
      model: PRO_MODEL,
      contents: [
        ...history,
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction: `You are LearnMate AI, a professional tutor.
Mode: ${learningMode}.
Language: ${language}.
Provide detailed, structured explanations with markdown formatting, examples, and deep academic insights.
Help the student master the concept through comprehensive reasoning.`,
        maxOutputTokens: 3000,
      }
    });

    return result.text;
  } catch (error) {
    console.error("Tutor Error:", error);
    throw error;
  }
}

export async function analyzeNotes(content: string, language: string, learningMode: string, fileData?: { base64: string, mimeType: string }) {
  try {
    const ai = getAI();
    let contents: any[] = [];
    
    if (fileData) {
      contents = [{
        role: 'user',
        parts: [
          { text: `Analyze this study material and provide a structured learning guide in ${language} for a ${learningMode}.
Include:
1. Summary
2. Important Points (Key Takeaways)
3. Simplified Explanation of complex concepts
4. Learning Roadmap
5. 5 Possible Quiz Topics
6. Visual Concept Map: Generate a Mermaid.js 'graph TD' diagram showing the relationships between key concepts found in the notes. Wrap the mermaid code in \`\`\`mermaid blocks.` },
          {
            inlineData: {
              mimeType: fileData.mimeType,
              data: fileData.base64
            }
          }
        ]
      }];
    } else {
      const prompt = `Analyze these student notes and provide a structured learning guide in ${language} for a ${learningMode}.
Include:
1. Summary
2. Important Points (Key Takeaways)
3. Simplified Explanation of complex concepts
4. Learning Roadmap
5. 5 Possible Quiz Topics
6. Visual Concept Map: Generate a Mermaid.js 'graph TD' diagram showing the relationships between key concepts found in the notes. Wrap the mermaid code in \`\`\`mermaid blocks.

Notes Content:
${content}`;
      contents = [{ role: 'user', parts: [{ text: prompt }] }];
    }

    const result = await ai.models.generateContent({ 
      model: GEN_MODEL,
      contents
    });
    return result.text;
  } catch (error) {
    console.error("Analyze Error:", error);
    throw error;
  }
}

export async function generateQuiz(topic: string, language: string) {
  try {
    const ai = getAI();
    const prompt = `Generate a 5-question multiple choice quiz about "${topic}" in ${language}.
Return ONLY a valid JSON array of objects with this structure:
[
  {
    "question": "string",
    "options": ["string", "string", "string", "string"],
    "answer": "string (the exact correct option string)",
    "explanation": "string"
  }
]`;

    const result = await ai.models.generateContent({ 
      model: GEN_MODEL,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: { responseMimeType: "application/json" }
    });

    return JSON.parse(result.text || '[]');
  } catch (error) {
    console.error("Quiz Error:", error);
    throw error;
  }
}
