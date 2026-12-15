import { GoogleGenerativeAI } from '@google/generative-ai';
import Product from '../models/Product.js';
import Review from '../models/Review.js';
import {
  buildSubcategoryFilter,
  inferSubcategory,
} from '../utils/subcategoryHelper.js';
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
      .select('name price category subcategory description rating stock')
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
          `- ${p.name} (Category: ${p.category} - ${inferSubcategory(p)}, Price: ₹${p.price}, Rating: ${p.rating}⭐, Stock: ${p.stock})`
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
          features: ['Premium ergonomic design', '1-Year Official Warranty'],
          seoTags: [category.toLowerCase(), name.toLowerCase(), 'shopnest', 'best buy'],
        },
      });
    }
    const prompt = `You are a professional e-commerce copywriter. Generate a concise product description for:
Product Name: ${name}
Category: ${category}
Key Highlights: ${keywords}
Rules:
- "description" must be strictly 2 short sentences (max 35 words total, ~2 lines).
- "features" must contain strictly 2 short bullet highlights (max 8 words each).
Respond in strict JSON format with these exact keys:
{
  "description": "Concise 2-sentence product overview (max 35 words)",
  "features": ["Short highlight 1", "Short highlight 2"],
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

    // Enforce hard limit: max 2 sentences for description and max 2 highlights
    if (typeof parsedData.description === 'string') {
      const sentences = parsedData.description.trim().match(/[^.!?]+[.!?]+/g);
      if (sentences && sentences.length > 2) {
        parsedData.description = sentences.slice(0, 2).join(' ').trim();
      }
    }
    if (Array.isArray(parsedData.features)) {
      parsedData.features = parsedData.features.slice(0, 2);
    }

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
    const { query, subcategory } = req.query;
    if (!query) {
      return res.status(400).json({ success: false, message: 'Search query is required' });
    }
    const model = getGeminiModel();
    let searchKeywords = [query];
    let maxPrice = null;
    if (model) {
      const prompt = `A user searched on an Electronics e-commerce store with this query: "${query}".
Extract:
1. Likely electronics product keywords, brands, or device types (e.g., laptop, macbook, book, smartphone, phone, earbuds, watch).
   CRITICAL: NEVER include prices, numbers, or budget phrases (like "30k", "30000", "under 30000", "below", "budget") in "keywords". If the user ONLY entered a budget/price with no product type or brand, return "keywords": [].
2. Maximum budget/price limit if mentioned in Indian Rupees (convert shorthand like "30 k" or "30k" to 30000; return null if not mentioned).
3. Synonyms or related keywords for MongoDB title/description matching.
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
    // Database search with extracted criteria across Electronics name & description
    const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Strip budget words/numbers even inside compound phrases (e.g. "30k mobile" -> "mobile")
    const cleanKeyword = (kw) =>
      String(kw || '')
        .replace(/\b(under|below|less\s*than|upto|up\s*to|within|max|budget|rs\.?|inr)\b/gi, ' ')
        .replace(/₹|\b\d+\s*k\b|\b\d{3,}\b/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    const safeKeywords = Array.from(
      new Set(searchKeywords.map(cleanKeyword).filter(Boolean))
    );

    // If user query only specified a budget (no product keyword), leave $or unset when maxPrice exists
    const activeKeywords =
      safeKeywords.length > 0
        ? safeKeywords
        : maxPrice && !isNaN(maxPrice)
          ? []
          : [query.trim()];

    const conditions = [{ category: 'Electronics' }];
    const subFilter = subcategory ? buildSubcategoryFilter(subcategory) : null;
    if (subFilter) {
      conditions.push(subFilter);
    }
    if (activeKeywords.length > 0) {
      conditions.push({
        $or: activeKeywords.flatMap((kw) => {
          const safeKw = escapeRegex(kw);
          return [
            { name: { $regex: safeKw, $options: 'i' } },
            { description: { $regex: safeKw, $options: 'i' } },
          ];
        }),
      });
    }
    if (maxPrice && !isNaN(maxPrice)) {
      conditions.push({ price: { $lte: Number(maxPrice) } });
    }
    const dbQuery = conditions.length === 1 ? conditions[0] : { $and: conditions };
    const products = await Product.find(dbQuery).sort({ createdAt: -1 }).limit(12);
    return res.status(200).json({
      success: true,
      searchIntent: {
        rawQuery: query,
        extractedKeywords: activeKeywords,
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

// Helper: Generate 6 structured hardware technical specifications with Gemini AI
export const generateSpecsForProduct = async ({ name, description = '', category = 'Electronics' }) => {
  const model = getGeminiModel();
  if (!model || !name) return null;

  const prompt = `You are a hardware specifications expert for an Electronics e-commerce store.
Product Name: ${name}
Category: ${category}
Description: ${description}

Generate strictly 6 concise, realistic technical specifications tailored to this exact device (for example: Processor, Display, Battery, Connectivity, Storage/Memory, Camera, Audio Drivers, OS/Warranty — pick the 6 most relevant for this device type).
Keep every "label" <= 22 characters and every "value" <= 36 characters.
Respond ONLY with a valid JSON array of 6 objects:
[
  { "label": "Processor", "value": "..." },
  { "label": "Display", "value": "..." }
]`;

  try {
    const result = await model.generateContent(prompt);
    let rawText = result.response.text().trim();
    if (rawText.startsWith('```json')) {
      rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
    } else if (rawText.startsWith('```')) {
      rawText = rawText.replace(/```/g, '').trim();
    }
    const parsed = JSON.parse(rawText);
    if (!Array.isArray(parsed)) return null;

    const cleaned = parsed
      .filter((item) => item && typeof item.label === 'string' && typeof item.value === 'string')
      .map((item) => ({
        label: item.label.trim().slice(0, 32),
        value: item.value.trim().slice(0, 60),
      }))
      .filter((item) => item.label && item.value)
      .slice(0, 6);

    return cleaned.length > 0 ? cleaned : null;
  } catch {
    return null;
  }
};

// ==========================================
// 5. Dynamic Product Technical Specs (Cached in MongoDB)
// ==========================================
// @route   POST /api/ai/product-specs/:productId
// @access  Public
export const getOrGenerateProductSpecs = async (req, res) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (Array.isArray(product.specs) && product.specs.length > 0) {
      return res.status(200).json({
        success: true,
        specs: product.specs,
        cached: true,
      });
    }

    const generatedSpecs = await generateSpecsForProduct({
      name: product.name,
      description: product.description,
      category: product.category,
    });

    if (generatedSpecs && generatedSpecs.length > 0) {
      product.specs = generatedSpecs;
      await product.save();
    }

    return res.status(200).json({
      success: true,
      specs: generatedSpecs || [],
      cached: false,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};