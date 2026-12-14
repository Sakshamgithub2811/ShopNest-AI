import { GoogleGenerativeAI } from '@google/generative-ai';
import Product from '../models/Product.js';
import Review from '../models/Review.js';
// Google Gemini AI Setup
const getGeminiModel = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.includes('your_gemini')) {
    return null; // Safe fallback agar key na ho
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });
};

// @desc    NestAI Shopping Assistant Chatbot
// @route   POST /api/ai/chat
// @access  Public
export const chatWithNestAI = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a message',
      });
    }

    // 1. Context Injection: MongoDB se currently available products fetch kiye
    const availableProducts = await Product.find({})
      .select('name price category rating stock')
      .limit(15);

    // 🔒 Code-Level Deterministic Guardrail: Agar DB me 0 products hain toh LLM ko call hi mat karo
    if (availableProducts.length === 0) {
      const isPolicyQuery = /(shipping|return|refund|payment|razorpay|upi|card|policy|delivery)/i.test(message);

      if (isPolicyQuery) {
        return res.status(200).json({
          success: true,
          reply:
            `📋 **ShopNest Store Policies:**\n` +
            `• **Free Shipping:** Orders above ₹500 par bilkul free delivery.\n` +
            `• **7-Day Returns:** Hassle-free 7-day return policy.\n` +
            `• **Secure Payments:** Razorpay encrypted UPI, Cards & NetBanking.\n\n` +
            `*(Note: Abhi catalog me 0 Electronics products listed hain.)*`,
        });
      }

      return res.status(200).json({
        success: true,
        reply:
          `Abhi ShopNest store par **koi bhi Electronics product listed nahi hai** (0 products in database). 🛍️\n\n` +
          `Isliye main abhi fake ya random product suggest nahi kar sakta. Jaise hi Admin Panel se products add honge, main live catalog me se best options recommend karunga!`,
      });
    }

    const productCatalog = availableProducts
      .map(
        (p) =>
          `- ${p.name} (Category: ${p.category}, Price: ₹${p.price}, Rating: ${p.rating}⭐, Stock: ${p.stock})`
      )
      .join('\n');

    // 2. Gemini Model fetch kiya
    const model = getGeminiModel();

    // Fallback: Agar API key na ho toh server crash nahi hoga, smart demo reply dega
    if (!model) {
      return res.status(200).json({
        success: true,
        reply: `Hello! I'm NestAI 🛍️. Currently operating in demo mode. We specialize in curated Electronics! Ask me about any listed product or store policy.`,
      });
    }

    // 3. System Prompt Engineering (AI ko rule aur catalog sikhana)
    const prompt = `You are "NestAI", an enthusiastic, friendly, and expert shopping assistant for the "ShopNest" Electronics e-commerce store.

Here is our current store catalog from our database:
${productCatalog}

Guidelines:
1. STRICT ANTI-HALLUCINATION RULE: Only recommend products explicitly listed in the database catalog above, with their exact name and ₹ price. NEVER invent or suggest products from outside knowledge.
2. If the catalog shows CATALOG_EMPTY, clearly inform the customer that no Electronics products are currently listed in the store right now (so you cannot suggest products yet), while still answering any store policy questions.
3. ShopNest sells Electronics products only.
4. Store policies:
   - Free shipping on orders above ₹500.
   - 7-day hassle-free return policy.
   - Secure payments via Razorpay (UPI, Cards).
5. If the user asks something completely off-topic (e.g. general knowledge, math homework), politely steer them back to shopping on ShopNest.
6. Keep your response concise, polite, and well-formatted with emojis.

Customer says: "${message}"`;

    // 4. Gemini se content generate karwaya
    const result = await model.generateContent(prompt);
    const reply = result.response.text();

    return res.status(200).json({
      success: true,
      reply,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ==========================================
// 2. AI Review Summarizer (Pros & Cons)
// ==========================================
// @route   POST /api/ai/summarize-reviews/:productId
// @access  Public
export const summarizeReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    const reviews = await Review.find({ product: productId });
    if (reviews.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          summary: 'No customer reviews available yet for AI summarization.',
          pros: ['Be the first to review this product!'],
          cons: [],
        },
      });
    }
    const reviewsText = reviews
      .map((r, i) => `${i + 1}. Rating: ${r.rating}/5, Comment: "${r.comment}"`)
      .join('\n');
    const model = getGeminiModel();
    if (!model) {
      return res.status(200).json({
        success: true,
        data: {
          summary: `Customers generally appreciate the ${product.name} for its quality and value.`,
          pros: ['High build quality', 'Value for money', 'Reliable performance'],
          cons: ['Limited stock availability'],
        },
      });
    }
    const prompt = `Analyze these customer reviews for the product "${product.name}":
${reviewsText}
Provide an objective review summary in strict JSON format with exactly these keys:
{
  "summary": "1-2 sentence overall customer consensus",
  "pros": ["Pro 1", "Pro 2", "Pro 3"],
  "cons": ["Con 1", "Con 2"]
}
Do not include any extra markdown formatting or text outside the JSON.`;
    const result = await model.generateContent(prompt);
    let rawText = result.response.text().trim();
    // Clean JSON formatting agar markdown codeblock mein aaye
    if (rawText.startsWith('```json')) {
      rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
    } else if (rawText.startsWith('```')) {
      rawText = rawText.replace(/```/g, '').trim();
    }
    const parsedData = JSON.parse(rawText);
    return res.status(200).json({
      success: true,
      data: parsedData,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};




// ==========================================
// 3. Admin AI Product Description Generator
// ==========================================
// @route   POST /api/ai/generate-description
// @access  Private/Admin
export const generateProductDescription = async (req, res) => {
  try {
    const { name, category, keywords = '' } = req.body;
    if (!name || !category) {
      return res.status(400).json({
        success: false,
        message: 'Product name and category are required',
      });
    }
    const model = getGeminiModel();
    if (!model) {
      return res.status(200).json({
        success: true,
        data: {
          description: `Experience cutting-edge quality with the all-new ${name}. Designed for peak performance in ${category}.`,
          features: ['Premium ergonomic design', 'Durable high-grade materials', '1-Year Official Warranty'],
          seoTags: [category.toLowerCase(), name.toLowerCase(), 'shopnest', 'best buy'],
        },
      });
    }
    const prompt = `You are a professional e-commerce copywriter. Generate a high-converting product description for:
Product Name: ${name}
Category: ${category}
Key Highlights: ${keywords}
Respond in strict JSON format with these exact keys:
{
  "description": "Engaging 2-3 sentence product overview",
  "features": ["Bullet point feature 1", "Bullet point feature 2", "Bullet point feature 3", "Bullet point feature 4"],
  "seoTags": ["tag1", "tag2", "tag3", "tag4", "tag5"]
}
Do not include any text outside the JSON.`;
    const result = await model.generateContent(prompt);
    let rawText = result.response.text().trim();
    if (rawText.startsWith('```json')) {
      rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
    } else if (rawText.startsWith('```')) {
      rawText = rawText.replace(/```/g, '').trim();
    }
    const parsedData = JSON.parse(rawText);
    return res.status(200).json({
      success: true,
      data: parsedData,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// 4. Semantic / Natural Language Smart Search
// ==========================================
// @route   GET /api/ai/smart-search
// @access  Public
export const smartSearch = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) {
      return res.status(400).json({ success: false, message: 'Search query is required' });
    }
    const model = getGeminiModel();
    let searchKeywords = [query];
    let maxPrice = null;
    if (model) {
      const prompt = `A user searched on an e-commerce store with this query: "${query}".
Extract:
1. Likely product category or primary item keyword.
2. Maximum budget/price limit if mentioned in rupees (as a number, or null).
3. Synonyms or related keywords for database matching.
Respond in strict JSON:
{
  "keywords": ["keyword1", "keyword2"],
  "maxPrice": number or null
}
Return ONLY valid JSON.`;
      try {
        const result = await model.generateContent(prompt);
        let rawText = result.response.text().trim();
        if (rawText.startsWith('```json')) {
          rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
        } else if (rawText.startsWith('```')) {
          rawText = rawText.replace(/```/g, '').trim();
        }
        const parsed = JSON.parse(rawText);
        if (parsed.keywords && Array.isArray(parsed.keywords)) {
          searchKeywords = parsed.keywords;
        }
        maxPrice = parsed.maxPrice;
      } catch (parseErr) {
        searchKeywords = [query];
      }
    }
    // Database search with extracted criteria
    const regexQueries = searchKeywords.map((kw) => ({
      name: { $regex: kw, $options: 'i' },
    }));
    let dbQuery = {
      $or: regexQueries,
    };
    if (maxPrice && !isNaN(maxPrice)) {
      dbQuery.price = { $lte: Number(maxPrice) };
    }
    const products = await Product.find(dbQuery).limit(8);
    return res.status(200).json({
      success: true,
      searchIntent: {
        rawQuery: query,
        extractedKeywords: searchKeywords,
        maxPrice,
      },
      count: products.length,
      products,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};