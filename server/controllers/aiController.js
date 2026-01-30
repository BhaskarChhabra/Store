import { GoogleGenerativeAI } from "@google/generative-ai"; // Or OpenAI
import dotenv from "dotenv";
dotenv.config(); 
const API_KEY = "AIzaSyA31hP5ku0acmuO0OU7IqIiMnXEefo4Qs4"; 
const genAI = new GoogleGenerativeAI(API_KEY);
// controllers/aiController.js update
// controllers/aiController.js

export const generateMarketingContent = async (req, res) => {
  try {
    const { productName, category, brand, mode } = req.body;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" }); 

    // ✅ STRICT PROMPT: Intro aur Outro ko bilkul mana kar diya hai
    const prompt = mode === 'enhance' 
      ? `Task: Generate product details for e-commerce.
         Product: ${productName}
         Category: ${category}
         Brand: ${brand}

         Return ONLY the following structure without any introductory text, greetings, or conversational fillers:
         Line 1: A premium 2-line description.
         Line 2-4: Three bullet points of key features.
         Line 5: Material or weight suggestion.
         
         Constraint: Start directly with the description.`
      : `Write a short social media post for ${productName}. No intro text.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim(); // ✅ trim() faltu spaces hata dega

    console.log(`[AI Engine] Structured content generated for: ${productName}`);
    res.json({ content: text });
  } catch (error) {
    console.error("AI Error:", error.message);
    res.status(500).json({ message: "AI Sync Failed", error: error.message });
  }
};