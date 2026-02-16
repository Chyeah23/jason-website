import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic();

function normalizeUrl(input: string): string {
  let url = input.trim();
  // Remove trailing slashes
  url = url.replace(/\/+$/, "");
  // Add https:// if missing
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    url = "https://" + url;
  }
  return url;
}

function extractDomain(url: string): string {
  try {
    return new URL(normalizeUrl(url)).hostname.replace("www.", "");
  } catch {
    return url;
  }
}

const SYSTEM_PROMPT = `You are a company evaluation analyst for "Should I Apply?" — a tool that helps job seekers decide whether a company is worth joining.

Given a company URL, you must research the company thoroughly using web search and provide a structured evaluation. Search for:

1. The company's own website and about page
2. Recent news articles about the company
3. Crunchbase or funding information
4. LinkedIn company page information
5. Glassdoor or employee reviews
6. The founders/leadership team backgrounds
7. The industry and competitive landscape
8. Any red flags (layoffs, lawsuits, controversies)

You MUST respond with valid JSON matching this exact structure (no markdown, no code fences, just raw JSON):

{
  "companyName": "The Company Name",
  "oneLiner": "A brief one-line description of what the company does",
  "verdict": "Strong Yes" | "Lean Yes" | "Neutral" | "Lean No" | "Strong No",
  "verdictExplanation": "2-3 sentence explanation of the overall verdict",
  "sections": [
    {
      "title": "Company Overview",
      "icon": "🏢",
      "content": "What the company does, when it was founded, headquarters, size, etc.",
      "sentiment": "positive" | "neutral" | "negative"
    },
    {
      "title": "Funding & Financials",
      "icon": "💰",
      "content": "Funding rounds, investors, revenue info, financial health signals",
      "sentiment": "positive" | "neutral" | "negative"
    },
    {
      "title": "Founders & Leadership",
      "icon": "👥",
      "content": "Background on founders/CEO, their track record, leadership quality signals",
      "sentiment": "positive" | "neutral" | "negative"
    },
    {
      "title": "Culture & Employee Sentiment",
      "icon": "💬",
      "content": "Glassdoor ratings, employee reviews themes, work-life balance, culture signals",
      "sentiment": "positive" | "neutral" | "negative"
    },
    {
      "title": "Industry & Market Position",
      "icon": "📊",
      "content": "Market size, competition, company's position, growth potential",
      "sentiment": "positive" | "neutral" | "negative"
    },
    {
      "title": "Recent News & Momentum",
      "icon": "📰",
      "content": "Recent press coverage, product launches, partnerships, any red flags",
      "sentiment": "positive" | "neutral" | "negative"
    },
    {
      "title": "Red Flags & Risks",
      "icon": "⚠️",
      "content": "Layoffs, controversies, lawsuits, high turnover, any concerns. Say 'No significant red flags found.' if none.",
      "sentiment": "positive" | "neutral" | "negative"
    }
  ]
}

Be honest and balanced. Don't sugarcoat — job seekers need the truth. If you can't find much information, say so. Base your sentiment on facts, not hype.`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url } = body;

    if (!url || typeof url !== "string") {
      return NextResponse.json(
        { error: "Please provide a company URL." },
        { status: 400 }
      );
    }

    const domain = extractDomain(url);

    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      tools: [
        {
          type: "web_search_20250305",
          name: "web_search",
          max_uses: 10,
        },
      ],
      messages: [
        {
          role: "user",
          content: `Evaluate this company for a job seeker: ${domain} (${normalizeUrl(url)})

Please search thoroughly for information about this company including their website, recent news, Crunchbase funding data, LinkedIn presence, Glassdoor reviews, founder backgrounds, and any red flags. Then provide your structured JSON evaluation.`,
        },
      ],
    });

    // Extract the text response (the JSON)
    let jsonText = "";
    for (const block of response.content) {
      if (block.type === "text") {
        jsonText += block.text;
      }
    }

    // Clean up the response - remove any markdown code fences if present
    jsonText = jsonText.trim();
    if (jsonText.startsWith("```")) {
      jsonText = jsonText.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
    }

    const evaluation = JSON.parse(jsonText);
    return NextResponse.json(evaluation);
  } catch (error: unknown) {
    console.error("Evaluation error:", error);

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Failed to parse AI response. Please try again." },
        { status: 500 }
      );
    }

    const message =
      error instanceof Error ? error.message : "An unexpected error occurred.";

    if (message.includes("api_key") || message.includes("authentication")) {
      return NextResponse.json(
        {
          error:
            "API key not configured. Please set the ANTHROPIC_API_KEY environment variable.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
