// Serverless route: keeps ANTHROPIC_API_KEY on the server, never in the browser.
// The client posts { kind } and gets back { text }.

export const runtime = "edge";

const METHOD_CORPUS = `Mechanical Recycling (Recycling) — owns: the plastic we already collect and sort. Melt it, reshape it. Temp 150-280C, continuous, ~20 Mt/yr global capacity, output recycled pellets valued $755-1351/t rPET. Handles mainly PET and HDPE. Limits: downcycling not closed-loop, rPET ~80% above virgin PET in Europe so economics lean on mandates. Players: incumbent processors, Banyan Nation, Recykal.

Enzymatic Depolymerization (Recycling) — owns: clean PET that deserves a true closed loop. Engineered enzymes cut PET back to monomers. Temp 50-72C, ~10 hrs, 50,000 t/yr Carbios Longlaville planned, output virgin-grade PET monomers at $1.51/kg modeled. Handles PET only (one enzyme, one bond). Limits: no enzyme for PE or PP, needs clean warm feedstock. Players: Carbios + Indorama (~230M EUR, H1 2028), Samsara Eco, Apratima Biosolutions.

Catalytic Pyrolysis (Recovery) — owns: mixed and dirty plastic nothing else will take. Heat without oxygen cracks plastic into oil-like feedstock. Temp 450-600C, 50,000 t/yr LYB MoReTec-1, output pyrolysis oil + gas valued $600-900/t plus $200-400/t if ISCC certified. Handles PE, PP, PS, mixed; not PVC or PET. Limits: output is feedstock not finished plastic, much burned as fuel, energy intensive. Players: LyondellBasell, BASF, Shell, SABIC, ExxonMobil, Dow, $10B+ committed through 2030.

Supercritical Water (Recovery) — owns: the contaminated residuals every method rejects. Water hot and pressurized enough to dissolve almost anything. Temp >374C >220 bar, ~25-30 min, 20,000 t/yr Mura Teesside, output virgin-equivalent hydrocarbon feedstock. Handles multilayer films, mixed, contaminated. Limits: high energy and capex, still needs pre-sorted waste. Players: Mura Technology with Dow and KBR, targeting 1.5 Mt/yr by 2032.

Biotech Remediation (Remediation) — owns: plastic that has already escaped into the environment. Organisms degrade plastic where it sits. Ambient temp, up to 22 months (X-32 natural state), pre-commercial, output CO2/water/biomass with no material recovered. Handles polyolefins, polyesters, polyamides. Limits: slow, no recoverable material so no resale, hard to control in field. Players: Breaking, Wyss/Colossal spinout, X-32 organism, $10.5M seed 2024, backed by George Church, Don Ingber, Ben Lamm.`;

const PROMPTS = {
  compare:
    "Explain in 3-4 sentences why these five are NOT competitors but five technologies solving five different pieces of the same problem. Name which piece each owns.",
  whitespace:
    "For a founder or investor: in 3-4 sentences, where is the genuine white space? Which polymers and waste streams still have no good solution, and what does that imply for where to build?",
  breaking:
    'In 3-4 sentences, explain why Breaking is mis-filed if put under "recycling," and what category it actually belongs to. Be precise about the difference.',
  economics:
    "In 3-4 sentences, give the honest economic read across these five: which are real businesses today, which depend on mandates and subsidies, and which have no revenue model yet. Use the cost figures.",
};

export async function POST(req) {
  try {
    const { kind } = await req.json();
    const ask = PROMPTS[kind];
    if (!ask) {
      return new Response(JSON.stringify({ error: "Unknown question." }), { status: 400 });
    }
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Server is missing its API key." }), { status: 500 });
    }

    const prompt = `You write for "The Ground Truth," a deep-tech publication. Voice: punchy, short sentences, engineering-first, skeptical, no em dashes, no corporate filler.\n\nThe five technologies:\n\n${METHOD_CORPUS}\n\n${ask}`;

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!res.ok) {
      const detail = await res.text();
      return new Response(JSON.stringify({ error: "Model request failed.", detail }), { status: 502 });
    }

    const data = await res.json();
    const text = (data.content || [])
      .map((i) => (i.type === "text" ? i.text : ""))
      .filter(Boolean)
      .join("\n")
      .trim();

    return new Response(JSON.stringify({ text }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: "Unexpected server error." }), { status: 500 });
  }
}
