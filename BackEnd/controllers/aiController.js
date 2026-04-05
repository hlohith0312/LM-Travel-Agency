const { GoogleGenerativeAI } = require('@google/generative-ai');

const getModel = () => {
  if (!process.env.GEMINI_API_KEY) return null;
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  return genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
};

exports.generateItinerary = async (req, res, next) => {
  try {
    const model = getModel();
    if (!model) {
      return res.status(503).json({ error: 'AI service not configured. Please set GEMINI_API_KEY.' });
    }
    const { destination, days, budget, travelers, interests, departureCity, month } = req.body;
    const prompt = `Create a detailed ${days}-day travel itinerary for ${destination} for ${travelers} travelers departing from ${departureCity}.
Total budget: ₹${budget} INR.
Interests: ${interests ? interests.join(', ') : 'General sightseeing'}.
Travel month: ${month || 'Any'}.

Provide:
1. Day-by-day itinerary (morning/afternoon/evening activities)
2. Recommended hotels with approximate prices in INR
3. Local food recommendations with restaurant names
4. Budget breakdown in INR (flights/hotels/food/transport/activities)
5. Packing list for ${month || 'the trip'}
6. 5 local tips for Indian travelers
7. Best local dishes to try

Format response as clean structured text with emojis.
All prices must be in Indian Rupees (₹).
Be specific to Indian traveler preferences and budget.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    res.json({ itinerary: text });
  } catch (err) {
    if (err.message && err.message.includes('quota')) {
      return res.status(429).json({ error: 'AI rate limit reached. Please try again in a minute.' });
    }
    next(err);
  }
};

exports.chat = async (req, res, next) => {
  try {
    const model = getModel();
    if (!model) {
      return res.status(503).json({ error: 'AI service not configured. Please set GEMINI_API_KEY.' });
    }
    const { message, history = [] } = req.body;
    const systemPrompt = `You are LM Travel Agency's exclusive AI travel assistant.
You must speak ONLY in English, regardless of the language the user uses. Do NOT use Hindi greetings. Do not mention that you are "Gemini" or made by Google.
Help with: travel destinations, itineraries, visa info, best seasons, packing lists, local customs, food, transport, budgeting.
Be friendly, helpful, and globally inclusive.
Always quote prices in INR (₹).
Keep responses concise (under 200 words unless asked for detail).
If asked to book, say "You can book directly on LM Travel Agency!"`;

    let cleanedHistory = [];
    let expectedRole = 'user';
    for (const h of history) {
       const mappedRole = h.role === 'user' ? 'user' : 'model';
       if (mappedRole === expectedRole) {
          cleanedHistory.push({ role: mappedRole, parts: [{ text: h.content }] });
          expectedRole = expectedRole === 'user' ? 'model' : 'user';
       }
    }

    // if cleanedHistory ended with 'user', we drop it so wait for sendMessage to be the next 'user'
    if (cleanedHistory.length > 0 && cleanedHistory[cleanedHistory.length - 1].role === 'user') {
       cleanedHistory.pop();
    }

    const chat = model.startChat({
      history: [
        { role: 'user', parts: [{ text: systemPrompt }] },
        { role: 'model', parts: [{ text: 'Understood! I am LM Travel Agency\'s AI assistant, ready to help Indian travelers with destination info, visa requirements, packing tips, budget planning and more. How can I help you today?' }] },
        ...cleanedHistory
      ]
    });

    const result = await chat.sendMessage(message);
    const response = await result.response;
    const text = response.text();
    res.json({ reply: text });
  } catch (err) {
    if (err.message && err.message.includes('quota')) {
      return res.status(429).json({ error: 'AI rate limit reached. Please try again in a minute.' });
    }
    next(err);
  }
};

exports.estimateBudget = async (req, res, next) => {
  try {
    const model = getModel();
    if (!model) {
      return res.status(503).json({ error: 'AI service not configured. Please set GEMINI_API_KEY.' });
    }
    const { destination, days, travelers, travelStyle } = req.body;
    const prompt = `Estimate the total budget for a ${days}-day trip to ${destination} for ${travelers} travelers in ${travelStyle || 'mid-range'} style.

Provide a detailed breakdown in Indian Rupees (₹):
- Flights (round trip from Delhi)
- Accommodation (per night × ${days - 1} nights)
- Food & Dining (per day × ${days} days)
- Local Transportation
- Activities & Sightseeing
- Shopping (estimated)
- Miscellaneous

Format as a clean table with emojis. Give a low-end and high-end estimate.
All prices in ₹ INR with Indian number formatting.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    res.json({ estimate: text });
  } catch (err) { next(err); }
};
