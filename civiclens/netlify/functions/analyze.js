exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  if (!GEMINI_API_KEY) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "GEMINI_API_KEY not set in environment variables." }),
    };
  }

  let body;
  try {
    body = JSON.parse(event.body);
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: "Invalid JSON body." }) };
  }

  const { politician } = body;
  if (!politician || typeof politician !== "string") {
    return { statusCode: 400, body: JSON.stringify({ error: "Missing 'politician' field." }) };
  }

  const PROMPT = `You are CivicLens, a nonpartisan political integrity analyst. Provide a factual, evidence-based assessment of the US politician below using only publicly available information. Be equally rigorous regardless of party affiliation.

Return ONLY a valid JSON object — no markdown, no preamble, no trailing text — with this exact structure:

{
  "name": "Full Name",
  "title": "Current title e.g. Senator R-TX or Representative D-NY",
  "party": "Republican or Democrat or Independent",
  "state": "State abbreviation or Federal",
  "tenure": "e.g. Senator since 2009",
  "overallScore": 62,
  "overallGrade": "Fair",
  "dimensions": {
    "campaignFinance": {
      "score": 45,
      "summary": "2-3 sentences about PAC money, major donors, dark money, self-funding.",
      "keyFacts": ["Fact 1", "Fact 2", "Fact 3"]
    },
    "policyConsistency": {
      "score": 70,
      "summary": "2-3 sentences on voting record vs stated positions.",
      "keyFacts": ["Fact 1", "Fact 2"]
    },
    "conflictsOfInterest": {
      "score": 55,
      "summary": "2-3 sentences on known conflicts, stock trades, nepotism, financial disclosures.",
      "keyFacts": ["Fact 1", "Fact 2"]
    },
    "ethicsRecord": {
      "score": 60,
      "summary": "2-3 sentences on ethics investigations, censures, criminal charges, or clean record.",
      "keyFacts": ["Fact 1", "Fact 2"]
    },
    "transparency": {
      "score": 65,
      "summary": "2-3 sentences on financial disclosure quality, tax return release, openness.",
      "keyFacts": ["Fact 1", "Fact 2"]
    },
    "geopoliticalStances": {
      "israelGaza": "Factual 2-3 sentence description of their stated position and voting record on Israel/Gaza conflict.",
      "ukraine": "Factual 2-3 sentence description of their Ukraine/Russia stance and votes.",
      "china": "Factual 2-3 sentence description of their China policy stance.",
      "immigration": "Factual 2-3 sentence description of immigration stance vs actual votes.",
      "climatePolicy": "Factual 2-3 sentence description of climate stance vs votes and donor interests."
    }
  },
  "redFlags": [
    {"severity": "high", "description": "Specific documented concern"},
    {"severity": "medium", "description": "Another concern"}
  ],
  "positives": [
    "Documented positive or commendable aspect"
  ],
  "keyFindings": "2-3 paragraph factual narrative summarizing the overall integrity assessment. Separate paragraphs with a newline character.",
  "dataSources": ["FEC filings", "OpenSecrets", "VoteSmart", "GovTrack", "Congressional ethics disclosures"]
}

SCORING: Higher = higher integrity. 80-100 Excellent, 65-79 Good, 45-64 Fair, 25-44 Poor, 0-24 Very Poor.
overallGrade options: "Excellent", "Good", "Fair", "Poor", "Very Poor"
severity options: "high", "medium", "low"

RULES: Strictly factual. No editorializing. Same rigor for all parties. Return ONLY the JSON object.

Politician to analyze: ${politician.trim()}`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: PROMPT }] }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 2500,
          },
        }),
      }
    );

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      return {
        statusCode: response.status,
        body: JSON.stringify({ error: err.error?.message || `Gemini API error ${response.status}` }),
      };
    }

    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const clean = rawText.replace(/```json|```/g, "").trim();

    // Validate JSON before returning
    JSON.parse(clean);

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: clean,
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message || "Unexpected server error." }),
    };
  }
};
