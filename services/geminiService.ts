
import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

const base64toFile = async (base64: string, filename: string, mimeType: string): Promise<File> => {
    const dataUrl = `data:${mimeType};base64,${base64}`;
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    return new File([blob], filename, { type: mimeType });
}

export const applyFilter = async (images: File[], prompt: string): Promise<File> => {
  const model = 'gemini-2.5-flash-image-preview';

  const imageParts = await Promise.all(images.map(fileToGenerativePart));
  
  const textPart = {
      text: `You are an expert AI photo editor. Combine the provided images based on the user's instructions.
      The first image is the primary or base image. Subsequent images are layers or objects to be added.
      Follow the user's prompt precisely.
      Do not change the composition, objects, or content of the images unless instructed.
      Return only the final, processed image and no text.
      User's instructions: "${prompt}"`
  };

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model,
      contents: {
        parts: [...imageParts, textPart],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    const candidate = response.candidates?.[0];
    const parts = candidate?.content?.parts;

    if (parts && Array.isArray(parts)) {
        for (const part of parts) {
            if (part.inlineData?.data) {
                const { data: base64, mimeType } = part.inlineData;
                return await base64toFile(base64, `filtered_${Date.now()}.png`, mimeType);
            }
        }
    }
    
    throw new Error('No image was returned from the API. The model may have refused to generate the content.');

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to apply filter. The AI may have blocked the request due to safety policies or an internal error occurred.");
  }
};
