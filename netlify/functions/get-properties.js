// netlify/functions/get-properties.js
// Secure backend proxy — API key stays server-side, never exposed to browser

export default async function handler(request) {
  // Only allow POST
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  const MOONSHOT_API_KEY = process.env.MOONSHOT_API_KEY;
  const MOONSHOT_BASE_URL = process.env.MOONSHOT_BASE_URL || "https://api.moonshot.cn/v1";
  const MOONSHOT_MODEL = process.env.MOONSHOT_MODEL || "kimi-k2.5";

  if (!MOONSHOT_API_KEY) {
    return new Response(
      JSON.stringify({ error: "Server misconfigured — API key not set" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const city = body.city || "random";
  const count = Math.min(body.count || 5, 10);

  // Build the prompt for Kimi to search live property listings
  const cityInstruction = city === "random"
    ? "Pick a mix from New York, London, and Dubai (at least 1 from each city)."
    : `Focus on ${city} properties.`;

  const prompt = `You are a real estate data assistant. Search the web for ${count} REAL current property listings for sale in the following markets: New York City, London (UK), and Dubai (UAE).

${cityInstruction}

For each property, search actual listing sites like:
- New York: StreetEasy, Zillow, Realtor.com
- London: Rightmove, Zoopla, OnTheMarket
- Dubai: Bayut, PropertyFinder, Dubizzle

Return ONLY a valid JSON array with no other text, no markdown, no backticks. Each object must have these exact fields:
{
  "city": "New York" | "London" | "Dubai",
  "area": "neighborhood name",
  "type": "property type (e.g. 2-Bed Apartment, Studio, 3-Bed Villa)",
  "sqft": number (approximate square footage, convert from sqm if needed),
  "bedrooms": number,
  "bathrooms": number,
  "features": ["feature1", "feature2", "feature3", "feature4"],
  "yearBuilt": number (0 if unknown),
  "price": number (in local currency - USD for NYC, GBP for London, AED for Dubai),
  "currency": "USD" | "GBP" | "AED",
  "hint": "one line market context about this area or property type",
  "source": "name of the listing site where you found this"
}

Important:
- Use REAL current asking prices from actual listings you find online
- Include a good mix of property types (studios, apartments, houses, villas, penthouses)
- Include a mix of price ranges (affordable to luxury)
- The hint should contain useful market insight (avg price/sqft, yield, recent trends)
- Return ONLY the JSON array, nothing else`;

  try {
    const response = await fetch(`${MOONSHOT_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${MOONSHOT_API_KEY}`,
      },
      body: JSON.stringify({
        model: MOONSHOT_MODEL,
        messages: [
          {
            role: "system",
            content: "You are a real estate data assistant. You search the web for current property listings and return structured JSON data. Always search for the latest listings. Return only valid JSON with no extra text.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 4000,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Moonshot API error:", response.status, errText);
      return new Response(
        JSON.stringify({
          error: "Upstream API error",
          status: response.status,
          fallback: true,
        }),
        {
          status: 502,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
          },
        }
      );
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";

    // Try to parse the JSON from the response
    let properties;
    try {
      // Strip markdown code fences if present
      const cleaned = content.replace(/```json?\s*/g, "").replace(/```\s*/g, "").trim();
      properties = JSON.parse(cleaned);
    } catch (parseError) {
      console.error("Failed to parse Kimi response:", content);
      return new Response(
        JSON.stringify({
          error: "Failed to parse property data",
          fallback: true,
          raw: content.substring(0, 500),
        }),
        {
          status: 422,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
          },
        }
      );
    }

    // Validate and clean the properties
    const validated = properties
      .filter(
        (p) =>
          p.city && p.area && p.type && p.price && p.currency && typeof p.price === "number"
      )
      .map((p) => ({
        city: p.city,
        area: p.area,
        type: p.type,
        sqft: p.sqft || 0,
        bedrooms: p.bedrooms || 0,
        bathrooms: p.bathrooms || 0,
        features: Array.isArray(p.features) ? p.features.slice(0, 4) : [],
        yearBuilt: p.yearBuilt || 0,
        price: Math.round(p.price),
        currency: p.currency,
        hint: p.hint || "",
        source: p.source || "Web",
        emoji: getEmoji(p.city, p.type),
      }));

    return new Response(
      JSON.stringify({
        properties: validated,
        source: "live",
        model: MOONSHOT_MODEL,
        timestamp: new Date().toISOString(),
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
          "Cache-Control": "no-cache",
        },
      }
    );
  } catch (err) {
    console.error("Function error:", err);
    return new Response(
      JSON.stringify({ error: err.message, fallback: true }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }
}

function getEmoji(city, type) {
  const t = type.toLowerCase();
  if (t.includes("villa")) return "🏖️";
  if (t.includes("house") || t.includes("brownstone") || t.includes("townhouse")) return "🏠";
  if (t.includes("penthouse")) return "🏙️";
  if (t.includes("studio")) return "🏢";
  if (t.includes("loft")) return "🏗️";
  if (city === "New York") return "🗽";
  if (city === "London") return "🏛️";
  if (city === "Dubai") return "🌴";
  return "🏢";
}
