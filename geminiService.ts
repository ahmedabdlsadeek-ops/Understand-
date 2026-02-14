
import { GoogleGenAI, GenerateContentResponse, Part, Type, Modality } from "@google/genai";
import { StudyContext, ChatMessage, Source, Flashcard } from "../types";

const API_KEY = process.env.API_KEY || "";

// Helper for cleaning text
export const cleanText = (text: string) => {
  return text
    .replace(/\*\*\*/g, '')
    .replace(/\*\*/g, '')
    .trim();
};

export const getGeminiResponse = async (
  prompt: string,
  history: ChatMessage[],
  context: StudyContext | null,
  actionType: 'chat' | 'flashcards' | 'summary' | 'image' = 'chat',
  imageSize?: "1K" | "2K" | "4K"
): Promise<{ text: string, sources: Source[], flashcards?: Flashcard[], imageUrl?: string }> => {
  
  // Choose model based on task to optimize quota and speed
  let modelName = 'gemini-2.5-flash-lite'; // Default: Fast & Low Latency
  
  if (actionType === 'flashcards' || actionType === 'summary') {
    modelName = 'gemini-3-flash-preview'; // Better reasoning + search
  } else if (actionType === 'image') {
    modelName = 'gemini-3-pro-image-preview';
  } else if (context?.type === 'video') {
    modelName = 'gemini-3-pro-preview'; // Heavy analysis
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const parts: Part[] = [];

  let systemInstruction = `أنت مساعد تعليمي ذكي وودود تدعى "ذاكرلي". 
مهمتك: مساعدة المستخدم في فهم المحتوى المرفق بأسلوب مباشر وبسيط.`;

  if (actionType === 'image') {
    systemInstruction = `أنت مصمم صور تعليمي. قم بإنشاء صورة توضيحية بناءً على طلب المستخدم لمساعدته في تخيل المفهوم الدراسي.`;
  }

  if (context && actionType !== 'image') {
    if (context.type === 'text' || context.type === 'url') {
      parts.push({ text: `المحتوى الدراسي المرفق:\n${context.content}` });
    } else if (['video', 'audio', 'pdf'].includes(context.type)) {
      parts.push({
        inlineData: {
          mimeType: context.mimeType || 'application/pdf',
          data: context.content
        }
      });
    }
  }
  
  parts.push({ text: prompt });

  try {
    const config: any = {
      systemInstruction,
      temperature: 0.4,
    };

    // Add search grounding for high-quality responses
    if (modelName.includes('flash') || modelName.includes('pro')) {
      config.tools = [{ googleSearch: {} }];
    }

    if (actionType === 'image') {
      config.imageConfig = {
        aspectRatio: "1:1",
        imageSize: imageSize || "1K"
      };
    }

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: modelName,
      contents: { parts },
      config,
    });

    let text = "";
    let imageUrl = undefined;
    
    // Handle image generation response
    if (actionType === 'image') {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          imageUrl = `data:image/png;base64,${part.inlineData.data}`;
        } else if (part.text) {
          text += part.text;
        }
      }
    } else {
      text = response.text || "";
    }

    // Extract grounding sources
    const sources: Source[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web && chunk.web.uri) {
          sources.push({ title: chunk.web.title || "مصدر خارجي", uri: chunk.web.uri });
        }
      });
    }

    let flashcards: Flashcard[] | undefined;
    if (actionType === 'flashcards') {
      const pairs = text.split(/\n(?=س:)/);
      flashcards = pairs.map(p => {
        const [q, a] = p.split(/\n?ج:/);
        return { question: q?.replace('س:', '').trim() || '', answer: a?.trim() || '' };
      }).filter(f => f.question && f.answer);
    }

    return { text, sources, flashcards, imageUrl };
  } catch (error: any) {
    if (error.message?.includes("429") || error.message?.includes("RESOURCE_EXHAUSTED")) {
      throw new Error("عذراً، الضغط كبير حالياً. يرجى المحاولة مرة أخرى خلال دقيقة.");
    }
    if (error.message?.includes("Requested entity was not found")) {
      throw new Error("AUTH_REQUIRED");
    }
    throw error;
  }
};

export const generateSpeech = async (text: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `انطق النص التالي بوضوح وباللغة العربية الفصحى: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  return base64Audio || "";
};
