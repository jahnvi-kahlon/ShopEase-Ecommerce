const { GoogleGenAI } = require("@google/genai");
const Product = require("../models/Product");

const chatWithAI = async (req, res) => {
    try {
        const { message } = req.body;

        // Check user message
        if (!message || !message.trim()) {
            return res.status(400).json({
                message: "Please enter a message"
            });
        }

        if (message.length > 1000) {
            return res.status(400).json({
                message: "Message is too long"
            });
        }

        // Check API key
        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({
                message: "AI API key is not configured"
            });
        }

        // Connect Gemini AI
        const ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });

        // Get available products from MongoDB
        const products = await Product.find({
            stock: { $gt: 0 }
        }).select("name description category price stock");

        const productData = products.map(product => ({
            name: product.name,
            description: product.description,
            category: product.category,
            price: product.price,
            stock: product.stock
        }));

        // AI prompt
        const prompt = `
You are ShopEase AI Shopping Assistant.

Help customers find suitable products.

Available products from ShopEase:
${JSON.stringify(productData, null, 2)}

Customer message:
${message}

Instructions:
1. Suggest products only from the available product list.
2. Never invent product names or prices.
3. Recommend products according to customer budget and needs.
4. If no suitable product is available, politely explain that.
5. Mention product name and price in your response.
6. Keep your answer friendly, simple and helpful.
7. Do not claim that an out-of-stock product is available.
`

        // Generate AI response
        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt
        });

        res.status(200).json({
            reply: response.text
        });

    } catch (error) {
    console.log("AI ERROR:", error.message);

    return res.status(500).json({
        message: error.message
    });
}

       
};

module.exports = { chatWithAI };