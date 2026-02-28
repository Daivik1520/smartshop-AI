import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface Product {
  name: string;
  price: string;
  platform: string;
  url: string;
  description: string;
  rating?: string;
}

export async function findProducts(query: string): Promise<{ products: Product[]; analysis: string }> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `You are an elite e-commerce intelligence agent specialized in the Indian market. Your goal is to provide "industry-ready" product recommendations for: "${query}".
  
  Search major Indian platforms (Amazon.in, Flipkart, Myntra, Ajio, Tata CLiQ, Reliance Digital). 
  
  CRITICAL REQUIREMENTS:
  1. Select only highly-rated products (4.0+ stars) with significant review counts.
  2. Prioritize "Best Value" - the sweet spot between premium quality and competitive pricing.
  3. For each product, provide:
     - Accurate name and description.
     - Price in INR (₹) including both current price and MRP (e.g., "₹1,499 (MRP: ₹2,999)").
     - Direct, valid URL.
     - Platform name.
     - Rating (if available).
  
  Return a structured response:
  - "PRODUCTS_JSON": A JSON array of at least 5 objects [name, price, platform, url, description, rating].
  - "ANALYSIS": A professional markdown report analyzing market trends, price history, and why these specific items are the "industry-standard" choice for an Indian consumer today.`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "";
    
    // Improved extraction logic
    let products: Product[] = [];
    let analysis = text;

    // Look for JSON block
    const jsonBlockMatch = text.match(/```json\s*([\s\S]*?)```/) || text.match(/\[\s*\{\s*"name"[\s\S]*?\}\s*\]/);
    
    if (jsonBlockMatch) {
      try {
        const jsonStr = jsonBlockMatch[1] || jsonBlockMatch[0];
        products = JSON.parse(jsonStr.trim());
        // Remove the JSON block from analysis text to avoid duplication
        analysis = text.replace(jsonBlockMatch[0], "").replace(/PRODUCTS_JSON|ANALYSIS/g, "").trim();
      } catch (e) {
        console.error("Failed to parse products JSON", e);
      }
    }

    if (products.length === 0) {
      // Fallback: If no JSON found, try to extract from the text if it looks like a list
      // This is a safety measure
    }

    return { products, analysis };
  } catch (error) {
    console.error("Error finding products:", error);
    throw error;
  }
}
