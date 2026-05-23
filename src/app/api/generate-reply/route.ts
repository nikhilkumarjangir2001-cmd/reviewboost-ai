import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: Request) {
  try {
    const { reviewText, rating, businessName, businessCategory } = await req.json();

    if (!reviewText || !rating) {
      return NextResponse.json(
        { error: "Review text and rating are required fields." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    // --- FALLBACK MOCK AI RESPONDER ---
    // Triggered when API key is missing to support out-of-the-box local testing
    if (!apiKey) {
      const mockResponses = getLocalMockReplies(reviewText, rating, businessName || "our business", businessCategory || "business");
      return NextResponse.json(mockResponses);
    }

    // --- LIVE GEMINI API CONNECTIVITY ---
    const genAI = new GoogleGenerativeAI(apiKey);
    // Use gemini-1.5-flash as the fast, standard cost-effective model
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `You are a professional local business review responder and reputation manager.
Generate responses to the following customer review.

Business Details:
- Name: ${businessName || "our business"}
- Category/Industry: ${businessCategory || "services"}

Review Details:
- Customer Rating: ${rating} out of 5 stars
- Customer Review: "${reviewText}"

Please generate three distinct responses:
1. "professional": A formal, polite, and structure-driven reply. If the review is negative (3 stars or lower), politely apologize, take accountability, and offer them a direct way to contact management offline.
2. "friendly": A warm, casual, and highly appreciative response. Feel free to use friendly exclamations and emojis.
3. "seo": A response that is polite but structured to optimize local SEO search rankings. Naturally embed the business category/industry ("${businessCategory || "services"}") and 1-2 relevant local search keywords (e.g. "Seattle bakery", "expert dentist", "best plumbing repair") based on their review, without looking like keyword stuffing.

Return your response ONLY in JSON format. It must match this exact schema:
{
  "professional": "string",
  "friendly": "string",
  "seo": "string"
}

Do not include any extra explanation, headers, or markdown blocks. Just return raw JSON.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Strip markdown formatting if the model wraps the output in code blocks
    let cleanedText = text.trim();
    if (cleanedText.startsWith("```")) {
      cleanedText = cleanedText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    }

    try {
      const parsedJson = JSON.parse(cleanedText);
      return NextResponse.json(parsedJson);
    } catch (parseError) {
      console.error("Gemini JSON parse failed, returning raw response: ", text);
      // Construct manual response object if LLM output fails parsing
      return NextResponse.json({
        professional: text,
        friendly: text,
        seo: text
      });
    }

  } catch (error: any) {
    console.error("Error in generate-reply API: ", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

// Local smart responder for Mock Mode fallback
function getLocalMockReplies(
  reviewText: string,
  rating: number,
  businessName: string,
  businessCategory: string
) {
  const isNegative = rating <= 3;
  const lowercaseReview = reviewText.toLowerCase();

  // Keyword extraction for local SEO mock customization
  let itemKeyword = "services";
  if (lowercaseReview.includes("coffee") || lowercaseReview.includes("latte") || lowercaseReview.includes("matcha")) {
    itemKeyword = "cozy coffee and fresh drinks";
  } else if (lowercaseReview.includes("bread") || lowercaseReview.includes("pastry") || lowercaseReview.includes("sourdough")) {
    itemKeyword = "artisanal sourdough bread and pastries";
  } else if (lowercaseReview.includes("dental") || lowercaseReview.includes("teeth") || lowercaseReview.includes("dentist")) {
    itemKeyword = "gentle dental care";
  } else if (lowercaseReview.includes("food") || lowercaseReview.includes("menu") || lowercaseReview.includes("eat")) {
    itemKeyword = "delicious dining options";
  }

  if (isNegative) {
    return {
      professional: `Dear Customer, thank you for sharing your feedback with us regarding your recent experience at ${businessName}. We sincerely apologize for the delay and any noise issues you encountered. We strive to provide prompt, quality service, and it is clear we fell short. Please contact us directly at support@${businessName.toLowerCase().replace(/[^a-z]/g, "")}.com so we can address your concerns and make this right.`,
      friendly: `Hi there, we're really sorry to hear that your visit didn't go as expected! We always want to provide a relaxing experience, and we apologize that the service was slow. Please drop us a line at info@${businessName.toLowerCase().replace(/[^a-z]/g, "")}.com so we can check on this and get a chance to make it up to you!`,
      seo: `Thank you for reviewing ${businessName}. We appreciate constructive feedback on our ${businessCategory} services. We are working hard to improve our service speed and noise control to remain the top rated ${businessCategory} in our neighborhood. Please let us know if we can assist you further.`
    };
  } else {
    return {
      professional: `Dear Customer, we sincerely appreciate you taking the time to share your review. It is a pleasure to hear that you enjoyed our ${itemKeyword} at ${businessName}. Our team works hard to maintain high standards of quality, and your positive feedback is very encouraging. We look forward to serving you again in the near future.`,
      friendly: `Thanks so much for the awesome review! We are absolutely thrilled you enjoyed the ${itemKeyword} here at ${businessName}! 😊 The team was so happy to read your kind words. Can't wait to see you again soon!`,
      seo: `Thank you for reviewing ${businessName}! We are proud to be a highly recommended ${businessCategory} and are delighted that you enjoyed our local ${itemKeyword}. We look forward to welcoming you back for another great experience!`
    };
  }
}
