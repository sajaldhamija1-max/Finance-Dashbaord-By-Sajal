import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

export async function analyzeCompany(companyName) {
    // Using the user-confirmed working model
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `
    Analyze the company "${companyName}" for a financial dashboard.
    Return a STRICT JSON object with the following structure (no markdown code blocks, just raw JSON):
    {
      "overview": "A concise 2-3 sentence operational overview of what the company does and its current market position.",
      "ratios": [
        { "name": "P/E Ratio", "value": "25.4", "ideal": "20-25", "status": "Fair" },
        { "name": "Quick Ratio", "value": "0.8", "ideal": ">1.0", "status": "Low" },
        { "name": "Debt-to-Equity", "value": "1.2", "ideal": "<1.5", "status": "Good" },
        { "name": "ROE", "value": "15%", "ideal": ">15%", "status": "Good" }
      ],
      "news": [
        { "title": "Latest Q3 Earnings Report", "date": "2023-10-15", "url": "#" },
        { "title": "New Product Lineup Announced", "date": "2023-11-01", "url": "#" }
      ],
      "compliance": {
        "auditor": "Name of Auditor (e.g., Deloitte)",
        "status": "Clean/Qualified/Adverse",
        "analysis": "Brief analysis of statutory compliance and any red flags."
      }
    }
  `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        const cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();
        return JSON.parse(cleanText);
    } catch (error) {
        console.error("Gemini Analysis Error:", error);

        // Return Demo Data whenever there is an error (Rate Limit or other)
        return {
            overview: "⚠️ DEMO MODE (API Unavailable/Rate Limited): Apple Inc. is a global technology leader designing smartphones, personal computers, tablets, wearables, and accessories. Key products include iPhone, Mac, and iPad. Services include Apple Pay, Cloud, and App Store.",
            ratios: [
                { "name": "P/E Ratio", "value": "28.5", "ideal": "20-25", "status": "Fair" },
                { "name": "Quick Ratio", "value": "0.95", "ideal": ">1.0", "status": "Low" },
                { "name": "Debt-to-Equity", "value": "1.45", "ideal": "<1.5", "status": "Good" },
                { "name": "ROE", "value": "160%", "ideal": ">15%", "status": "Good" }
            ],
            news: [
                { "title": "Apple Q4 Earnings Beat Expectations", "date": "2023-11-02", "url": "#" },
                { "title": "New M3 MacBook Pro Released", "date": "2023-10-31", "url": "#" }
            ],
            compliance: {
                "auditor": "Ernst & Young LLP",
                "status": "Clean",
                "analysis": "Unqualified opinion reported. Compliant with major statutory requirements. No significant red flags in latest filings."
            }
        };
    }
}
