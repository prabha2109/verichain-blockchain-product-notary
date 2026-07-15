import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || '' 
});

const DEFAULT_MODEL = "gemini-3-flash-preview";

export async function getProductInsights(productData: any) {
  try {
    const prompt = `
      You are an expert product advisor for a blockchain-based product notary system called VeriChain.
      Given the following verified product metadata, provide safety tips, storage recommendations, and interesting facts about this type of product.
      
      Product Data:
      - Name: ${productData.name}
      - Brand: ${productData.brand}
      - Type: ${productData.type}
      - Manufacturing Date: ${productData.manufacturingDate}
      - Expiry Date: ${productData.expiryDate}
      - Price: ${productData.price}
      
      Return the response in a structured JSON format with the following fields:
      - safetyTips: A list of 3 safety tips.
      - storageTips: A list of 2 storage recommendations.
      - funFacts: 2 interesting facts or context about the product category.
      - summary: A brief (1-2 sentences) reassuring summary about the product's authenticity and characteristics.
    `;

    const response = await ai.models.generateContent({
      model: DEFAULT_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            safetyTips: { type: Type.ARRAY, items: { type: Type.STRING } },
            storageTips: { type: Type.ARRAY, items: { type: Type.STRING } },
            funFacts: { type: Type.ARRAY, items: { type: Type.STRING } },
            summary: { type: Type.STRING },
          },
          required: ["safetyTips", "storageTips", "funFacts", "summary"]
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("AI Insights Error:", error);
    return null;
  }
}

export async function generateProductDescription(name: string, brand: string, type: string) {
  try {
    const prompt = `
      As a marketing expert, generate a concise, professional, and appealing product description (max 200 characters) for a product registered on a blockchain ledger.
      
      Product: ${name}
      Brand: ${brand}
      Category: ${type}
      
      Return only the description text.
    `;

    const response = await ai.models.generateContent({
      model: DEFAULT_MODEL,
      contents: prompt,
    });

    return response.text?.trim() || "";
  } catch (error) {
    console.error("AI Description Error:", error);
    return "";
  }
}

export async function generateDesignConcepts(name: string, type: string) {
  try {
    const prompt = `
      You are a world-class industrial designer and creative director.
      For the product "${name}" (Category: ${type}), generate 4 distinct and visually diverse design "Concept Variations".
      Each should have a unique aesthetic direction.
      
      Return a JSON array of objects with:
      - title: A short, punchy name for the aesthetic (e.g., "Titanium Stealth", "Eco-Organic").
      - description: 1-2 sentences describing the materials, colors, and "vibe".
      - colorPalette: An array of 3 hex codes.
      - seed: A unique number (1-1000) to represent this design.
    `;

    const response = await ai.models.generateContent({
      model: DEFAULT_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              colorPalette: { type: Type.ARRAY, items: { type: Type.STRING } },
              seed: { type: Type.NUMBER },
            },
            required: ["title", "description", "colorPalette", "seed"]
          }
        }
      }
    });

    return JSON.parse(response.text || '[]');
  } catch (error) {
    console.error("AI Design Error:", error);
    return [];
  }
}
