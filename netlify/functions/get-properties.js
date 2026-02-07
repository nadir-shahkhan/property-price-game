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
  const MOONSHOT_BASE_URL = process.env.MOONSHOT_BASE_URL || "https://api.moonshot.ai/v1";
  const MOONSHOT_MODEL = process.env.MOONSHOT_MODEL || "moonshot-v1-8k";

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

  const count = Math.min(body.count || 5, 10);
  const mode = body.mode || "classic";

  // Build mode-specific prompt additions
  let modeInstructions = "";
  let priceField = "asking price";

  switch (mode) {
    case "luxury":
      modeInstructions = `
FILTER: Only include luxury properties — penthouses, villas, mansions, premium apartments.
All properties must have an asking price ABOVE the equivalent of $2,000,000 USD.
Focus on prime neighborhoods: Manhattan penthouses, Mayfair townhouses, Palm Jumeirah villas, Marina Bay penthouses, Peak area in Hong Kong, Minato-ku in Tokyo, 16th arrondissement in Paris, Grunewald in Berlin, Bosphorus-front in Istanbul, Point Piper/Mosman in Sydney.`;
      break;

    case "budget":
      modeInstructions = `
FILTER: Only include affordable properties under the equivalent of $500,000 USD.
Focus on entry-level: studios, 1-bed apartments, starter homes, co-ops.
Include neighborhoods where first-time buyers shop: Washington Heights NYC, Brixton London, JVC Dubai, Punggol Singapore, Tuen Mun Hong Kong, Adachi-ku Tokyo, 19th/20th arrondissement Paris, Spandau/Marzahn Berlin, Esenyurt Istanbul, Parramatta/Liverpool Sydney.`;
      break;

    case "new-builds":
      modeInstructions = `
FILTER: Only include properties built in 2020 or later (new builds/new construction).
Focus on new developments, recently completed towers, brand new apartments and houses.
These often include: smart home features, energy efficiency, modern amenities, developer warranties.`;
      break;

    case "historic":
      modeInstructions = `
FILTER: Only include properties built before 1950.
Focus on period properties: Victorian terraces, pre-war co-ops, Art Deco apartments, Georgian townhouses, Colonial-era bungalows, Haussmann apartments, Altbau flats, Ottoman-era houses.
Highlight architectural character, original features, heritage listings.`;
      break;

    case "rent":
      modeInstructions = `
IMPORTANT: Search for RENTAL listings, not sale listings.
Return the MONTHLY RENT price instead of sale price.
Search rental sections of listing sites (e.g. Bayut rentals, Rightmove to rent, StreetEasy rentals).
The "price" field should be MONTHLY RENT in local currency.
Rental yields field is not applicable — set to 0.`;
      priceField = "monthly rent";
      break;

    case "commercial":
      modeInstructions = `
FILTER: Only include COMMERCIAL properties — office spaces, retail units, shops, warehouses, industrial units.
Search commercial sections of listing sites.
Property types should be things like: "Office Space", "Retail Unit", "Warehouse", "Co-working Space", "Restaurant Unit", "Shop".
Features should include commercial details: ceiling height, loading dock, parking spaces, lease terms.
Include price per sqft in the avg_price_per_sqft field specific to commercial real estate in that area.`;
      break;

    case "appreciation":
      modeInstructions = `
SPECIAL MODE: "What Happened?" — Historical appreciation game.
For each property, provide TWO prices:
1. "price" = the CURRENT 2025 asking price / estimated value
2. "price_2020" = the estimated value of this same property in 2020 (5 years ago)

To estimate the 2020 price, use:
- Official price indices for the area (RERA, Land Registry, URA, CoreLogic etc.)
- Apply the inverse of the known 5-year appreciation rate for that neighborhood
- Cross-reference with historical transaction data

The player will see the 2020 price and property details, then guess the APPRECIATION PERCENTAGE over 5 years.

Add this extra field to each property JSON:
"price_2020": number (estimated value in 2020 in local currency)

Also add:
"appreciation_pct": number (actual percentage increase from 2020 to 2025)

Example: if price_2020 is 1,000,000 and current price is 1,450,000, appreciation_pct = 45.0`;
      break;

    default: // classic
      modeInstructions =
        "Pick a diverse mix of property types and price ranges across different cities.";
  }

  // Build the aggregation-based prompt for accurate median pricing
  const prompt = `You are a real estate market analyst. Your job is to provide ACCURATE, REALISTIC property prices based on aggregated market data — not single listings.

${modeInstructions}

For each property you return, follow this process:
1. Search MULTIPLE listing sites for similar properties in the same area (at least 3 sources)
2. Look at several comparable listings (same type, same area, similar size)
3. Calculate the MEDIAN asking price from these comparables — not the cheapest, not the most expensive
4. Cross-reference with market reports, price indices, and area averages from sources like:
   - Dubai: ValuStrat, RERA DXB index, PropertyFinder market reports, Bayut area guides
   - New York: StreetEasy data dashboard, UrbanDigs, Miller Samuel reports
   - London: Zoopla house price index, Savills research, Land Registry data
   - Singapore: URA transaction data, PropertyGuru market insights, EdgeProp analytics
   - Hong Kong: Centaline CCL index, Rating and Valuation Department data
   - Tokyo: Real Estate Japan price trends, REINS data
   - Paris: Meilleurs Agents price map, Notaires de France data
   - Berlin: Immobilienscout24 Preisatlas, Guthmann market reports
   - Istanbul: TUIK housing price index, Endeksa price data
   - Sydney: CoreLogic data, Domain house price report, SQM Research

I need ${count} properties across these 10 cities: New York, London, Dubai, Singapore, Hong Kong, Tokyo, Paris, Berlin, Istanbul, Sydney.

Pick a diverse mix — at least 4 different cities, variety of property types and price ranges.

For each property, return the MEDIAN price based on multiple comparable listings, NOT a single listing's asking price.

Return ONLY a valid JSON array. Each object must have:
{
  "city": "city name",
  "area": "neighborhood name",
  "type": "property type (e.g. 2-Bed Apartment, Studio, 3-Bed Villa)",
  "sqft": number (square footage — convert sqm × 10.764),
  "bedrooms": number,
  "bathrooms": number,
  "features": ["feature1", "feature2", "feature3", "feature4"],
  "yearBuilt": number (0 if unknown),
  "price": number (MEDIAN ${priceField} from multiple comparable listings, in local currency),
  "currency": "USD" | "GBP" | "AED" | "SGD" | "HKD" | "JPY" | "EUR" | "TRY" | "AUD",
  "hint": "one line of useful market context",
  "source": "comma-separated list of sources checked (e.g. 'Bayut, PropertyFinder, ValuStrat')",
  "avg_price_per_sqft": number (area average price per sqft from market reports, in local currency),
  "yoy_change": number (year-over-year price change % for this area — from official indices, not single listings),
  "rental_yield": number (typical annual rental yield % from market data),
  "comparables_checked": number (how many similar listings you compared to arrive at the price)${mode === "appreciation" ? ',\n  "price_2020": number (estimated value in 2020 in local currency),\n  "appreciation_pct": number (actual percentage increase from 2020 to 2025)' : ""}
}

CRITICAL RULES:
- The "price" must be a MEDIAN of multiple comparable listings, not a single listing
- The "avg_price_per_sqft" must come from area-wide market reports or indices, not a single listing
- The "yoy_change" must come from official price indices (RERA, Land Registry, URA, etc.), not individual listing comparisons
- The "source" field must list ALL sources you checked, separated by commas
- The "comparables_checked" field must show how many similar listings you reviewed
- If you can only find data from 1 source for a particular city, skip that city and pick another
- Prices should reflect the CURRENT market as of today — avoid stale or outdated listings
- Return ONLY the JSON array, no other text`;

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
            content:
              "You are a real estate market analyst. You search the web for current property listings across 10 global cities and return structured JSON data with median prices aggregated from multiple sources. Always search for the latest listings and cross-reference with market indices. Return only valid JSON with no extra text.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 6000,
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
      const cleaned = content
        .replace(/```json?\s*/g, "")
        .replace(/```\s*/g, "")
        .trim();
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
          p.city &&
          p.area &&
          p.type &&
          p.price &&
          p.currency &&
          typeof p.price === "number"
      )
      .map((p) => {
        const base = {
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
          avg_price_per_sqft: p.avg_price_per_sqft || 0,
          yoy_change: p.yoy_change || 0,
          rental_yield: p.rental_yield || 0,
          comparables_checked: p.comparables_checked || 0,
        };

        // Add appreciation mode fields
        if (mode === "appreciation") {
          base.price_2020 = Math.round(p.price_2020 || p.price * 0.7);
          base.appreciation_pct =
            p.appreciation_pct ||
            (base.price_2020 > 0
              ? ((base.price - base.price_2020) / base.price_2020) * 100
              : 0);
        }

        return base;
      });

    return new Response(
      JSON.stringify({
        properties: validated,
        source: "live",
        model: MOONSHOT_MODEL,
        mode: mode,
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
  if (t.includes("office")) return "🏢";
  if (t.includes("retail") || t.includes("shop")) return "🏪";
  if (t.includes("warehouse")) return "🏭";
  if (city === "New York") return "🗽";
  if (city === "London") return "🏛️";
  if (city === "Dubai") return "🌴";
  if (city === "Singapore") return "🦁";
  if (city === "Hong Kong") return "🏮";
  if (city === "Tokyo") return "⛩️";
  if (city === "Paris") return "🗼";
  if (city === "Berlin") return "🐻";
  if (city === "Istanbul") return "🕌";
  if (city === "Sydney") return "🦘";
  return "🏢";
}
