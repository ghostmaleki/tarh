
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const MODEL_NAME = 'gemini-2.5-flash-image';

// Utility to resize image to prevent 500 RPC errors (too large payload)
async function resizeImage(base64Str: string, maxWidth = 1024, maxHeight = 1024): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxWidth) {
          height *= maxWidth / width;
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width *= maxHeight / height;
          height = maxHeight;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.8)); // Use JPEG 0.8 to save space
    };
  });
}

export const generateFashionImage = async (
  modelImage: string | null,
  shirtImage: string | null,
  pantsImage: string | null,
  modelText: string,
  shirtText: string,
  pantsText: string,
  generalText: string
): Promise<string | null> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

  // Pre-process and resize images to ensure they pass the API limit
  const processedModel = modelImage ? await resizeImage(modelImage) : null;
  const processedShirt = shirtImage ? await resizeImage(shirtImage) : null;
  const processedPants = pantsImage ? await resizeImage(pantsImage) : null;

  const parts: any[] = [];

  let prompt = `Role: Elite AI Fashion Photographer & Retoucher.
  Objective: Create a single, high-end editorial fashion photograph.
  
  STRICT FACE PRESERVATION PROTOCOL:
  - If a model/person image is provided, you MUST map the clothing onto their body while keeping 100% of their original facial features, skin tone, and head structure.
  - DO NOT generate a new face or modify the existing one unless the user explicitly uses the keyword "CHANGE FACE".
  - Maintain the model's identity, especially if it's a known celebrity.

  SPECIFICATIONS:
  - Model Context: ${modelText || 'A high-fashion professional model.'}
  - Top/Shirt Details: ${shirtText || 'A designer shirt matching the provided visual reference.'}
  - Bottom/Pants Details: ${pantsText || 'High-quality matching trousers/pants.'}
  - Overall Atmosphere: ${generalText || 'Studio lighting, 8k, photorealistic, Vogue editorial style.'}

  Instruction: Combine all visual parts into one seamless outfit on the model provided.`;

  parts.push({ text: prompt });

  if (processedModel) parts.push({ inlineData: { mimeType: 'image/jpeg', data: processedModel.split(',')[1] } });
  if (processedShirt) parts.push({ inlineData: { mimeType: 'image/jpeg', data: processedShirt.split(',')[1] } });
  if (processedPants) parts.push({ inlineData: { mimeType: 'image/jpeg', data: processedPants.split(',')[1] } });

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: { parts },
      config: { imageConfig: { aspectRatio: "3:4" } }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    return null;
  } catch (error) {
    console.error("Image generation error:", error);
    throw error;
  }
};

export const editFashionImage = async (
  originalImage: string,
  editInstruction: string,
  referenceImage: string | null = null
): Promise<string | null> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

  // Resize images for reliability
  const processedOrig = await resizeImage(originalImage);
  const processedRef = referenceImage ? await resizeImage(referenceImage) : null;

  const parts: any[] = [
    { inlineData: { mimeType: 'image/jpeg', data: processedOrig.split(',')[1] } }
  ];

  if (processedRef) {
    parts.push({ inlineData: { mimeType: 'image/jpeg', data: processedRef.split(',')[1] } });
  }

  parts.push({
    text: `STRICT FACE PRESERVATION: You are modifying a fashion photo. KEEP THE MODEL'S FACE EXACTLY AS IS. 
    Only apply changes to the clothing, environment, or requested objects. 
    User Request: ${editInstruction}.
    ${processedRef ? "Use the second image as a visual inspiration for textures or colors." : ""}
    Quality: Professional color grading, realistic fabric physics, maintaining original model identity.`
  });

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: { parts },
      config: { imageConfig: { aspectRatio: "3:4" } }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    return null;
  } catch (error) {
    console.error("Image editing error:", error);
    throw error;
  }
};
