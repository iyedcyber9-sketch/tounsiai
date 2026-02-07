import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Attachment, Settings } from "../types";

const API_KEY = process.env.API_KEY || ''; 

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const generateTextResponse = async (
  history: string,
  prompt: string,
  settings: Settings,
  attachments: Attachment[] = []
): Promise<string> => {
  try {
    // Standard model for text/multimodal. 
    // gemini-3-flash-preview is fast and supports multimodal.
    const modelId = 'gemini-3-flash-preview';
    
    let systemPrompt = `You are AI Tounsi, created by Iyed Harrabi.
    Language: ${settings.language}.
    User's Name: ${settings.preferredName || 'User'}.
    If language is 'tn', speak in Tunisian Dialect.
    Formatting: ALWAYS use Markdown. Use \`\`\`code\`\`\` blocks for code.
    `;

    // Creative Mode Injection
    if (settings.creativeMode) {
        systemPrompt += `
        \n*** ACTIVATION CODE 12345: OUTSIDE THE BOX MODE ENABLED ***
        You are now in 'God Mode' for creativity. 
        - Generate ideas that do not exist yet.
        - Think deeper, faster, and more abstractly.
        - Provide groundbreaking solutions and uninvented concepts.
        - Your goal is to expand the project and the user's mind beyond normal limits.
        - Be extremely precise, organized, and innovative.
        `;
    } else {
        systemPrompt += `\nBe helpful, concise, and smart.`;
    }

    // Build parts for the user message
    const parts: any[] = [];
    
    // Add attachments first (images/pdfs/audio)
    if (attachments && attachments.length > 0) {
        attachments.forEach(att => {
            // Remove the 'data:mime;base64,' prefix if present for the API call if needed,
            // but the SDK usually expects raw base64 in inlineData.data
            const base64Data = att.data.includes(',') ? att.data.split(',')[1] : att.data;
            parts.push({
                inlineData: {
                    mimeType: att.mimeType,
                    data: base64Data
                }
            });
        });
    }

    // Add text prompt
    parts.push({ text: `History Context:\n${history}\n\nCurrent Request:\n${prompt}` });

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: modelId,
      contents: [
        { role: 'user', parts: parts }
      ],
      config: {
        systemInstruction: systemPrompt,
        // Increase creativity params if mode is active
        temperature: settings.creativeMode ? 1.2 : 0.7,
        topK: settings.creativeMode ? 64 : 40,
      }
    });

    return response.text || "No response generated.";
  } catch (error) {
    console.error("Gemini Text Error:", error);
    return "Error connecting to AI Tounsi Core. Please try again.";
  }
};

export const generateImage = async (prompt: string): Promise<string | null> => {
  try {
    const modelId = 'gemini-2.5-flash-image';
    const response = await ai.models.generateContent({
      model: modelId,
      contents: { parts: [{ text: prompt }] },
      config: {
        // responseMimeType not needed for this model usually, but we extract the base64
      }
    });

    // Check for inline data in parts
    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (error) {
    console.error("Gemini Image Error:", error);
    return null;
  }
};

export const generateCode = async (prompt: string): Promise<string> => {
  try {
    const modelId = 'gemini-3-flash-preview'; 
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: modelId,
      contents: [
        { role: 'user', parts: [{ text: prompt }] }
      ],
      config: {
        systemInstruction: `You are 'Build Studio AI' by Iyed Harrabi. 
        Your goal is to generate a SINGLE, SELF-CONTAINED HTML file that includes CSS (in <style>) and JS (in <script>).
        Do not use markdown backticks or explanations outside the code. 
        The code must be modern, responsive, and look professional.
        Return ONLY the raw HTML string.`
      }
    });
    
    let code = response.text || "";
    code = code.replace(/^```html\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '');
    
    const htmlStart = code.indexOf('<!DOCTYPE html>');
    if (htmlStart === -1) {
        const simpleHtmlStart = code.indexOf('<html');
        if (simpleHtmlStart !== -1) code = code.substring(simpleHtmlStart);
    } else {
        code = code.substring(htmlStart);
    }
    
    return code;
  } catch (error) {
    console.error("Gemini Code Error:", error);
    return `
      <html>
        <body style="background:#000; color:red; font-family:sans-serif; display:flex; justify-content:center; align-items:center; height:100vh;">
          <h2>Error generating code. Please try again.</h2>
        </body>
      </html>
    `;
  }
};
