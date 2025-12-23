
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const MODEL_NAME = 'gemini-2.5-flash-image';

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
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);
      }
      resolve(canvas.toDataURL('image/jpeg', 0.85));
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

  const processedModel = modelImage ? await resizeImage(modelImage) : null;
  const processedShirt = shirtImage ? await resizeImage(shirtImage) : null;
  const processedPants = pantsImage ? await resizeImage(pantsImage) : null;

  const parts: any[] = [];

  const prompt = `Task: Professional AI Fashion Synthesis.
  Output Style: High-end editorial photography, Vogue quality, 8k resolution, cinematic lighting.
  
  CORE RULE - IDENTITY PRESERVATION: 
  - If a model image is provided, KEEP THE FACE, SKIN TONE, AND BONE STRUCTURE 100% IDENTICAL. 
  - Seamlessly wrap the provided clothing items onto the model's body.
  
  COMPOSITION:
  - Model Context: ${modelText || 'A professional fashion model in a neutral pose.'}
  - Top/Shirt: ${shirtText || 'The shirt shown in the reference image, maintained in texture and fit.'}
  - Bottom/Pants: ${pantsText || 'The pants/bottoms shown in the reference image.'}
  - Environment/Vibe: ${generalText || 'Minimalist high-fashion studio, soft shadows.'}

  Instructions: Merge all visual elements into one cohesive masterpiece. Maintain realistic fabric physics and textures.`;

  parts.push({ text: prompt });

  if (processedModel) parts.push({ inlineData: { mimeType: 'image/jpeg', data: processedModel.split(',')[1] } });
  if (processedShirt) parts.push({ inlineData: { mimeType: 'image/jpeg', data: processedShirt.split(',')[1] } });
  if (processedPants) parts.push({ inlineData: { mimeType: 'image/jpeg', data: processedPants.split(',')[1] } });

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: { parts },
      config: { 
        imageConfig: { aspectRatio: "3:4" }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    return null;
  } catch (error) {
    console.error("AI Generation Error:", error);
    throw error;
  }
};

export const editFashionImage = async (
  originalImage: string,
  editInstruction: string,
  referenceImage: string | null = null
): Promise<string | null> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

  const processedOrig = await resizeImage(originalImage);
  const processedRef = referenceImage ? await resizeImage(referenceImage) : null;

  const parts: any[] = [
    { inlineData: { mimeType: 'image/jpeg', data: processedOrig.split(',')[1] } }
  ];

  if (processedRef) {
    parts.push({ inlineData: { mimeType: 'image/jpeg', data: processedRef.split(',')[1] } });
  }

  parts.push({
    text: `MODIFICATION REQUEST: ${editInstruction}.
    CRITICAL: Preserve the model's facial features and identity perfectly. Only modify elements like clothing color, fabric type, lighting, or background.
    ${processedRef ? "Use the provided reference image for material/color inspiration." : ""}`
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
    console.error("AI Editing Error:", error);
    throw error;
  }
};
