import { GoogleGenAI } from "@google/genai";
import { EditResult } from '../types';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Sends an image and a text prompt to Gemini to perform an edit.
 * Using 'gemini-2.5-flash-image' as it supports image input and editing capabilities
 * efficiently ("nano banana" series).
 */
export const editRoomImage = async (
  base64Image: string,
  userPrompt: string
): Promise<EditResult> => {
  try {
    // Remove header from base64 string if present (e.g., "data:image/jpeg;base64,")
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

    // Construct a prompt that enforces "spot editing" behavior
    const enhancedPrompt = `
      Instruction: ${userPrompt}.
      Constraint: Modify ONLY the object or area specified in the instruction. 
      Keep the rest of the room, lighting, and perspective exactly as they are. 
      The result must be photorealistic.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType: 'image/jpeg', // Assuming JPEG for simplicity, though PNG works too
            },
          },
          {
            text: enhancedPrompt,
          },
        ],
      },
      // Note: responseMimeType is not supported for nano banana series models currently.
    });

    let imageUrl: string | null = null;
    let textDescription: string | null = null;

    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64EncodeString = part.inlineData.data;
          // Construct the data URL. Note: The API returns raw base64.
          // We assume image/png or image/jpeg based on input, but usually it returns valid image data.
          imageUrl = `data:image/png;base64,${base64EncodeString}`;
        } else if (part.text) {
          textDescription = part.text;
        }
      }
    }

    return { imageUrl, textDescription };

  } catch (error) {
    console.error("Error editing image with Gemini:", error);
    throw error;
  }
};
