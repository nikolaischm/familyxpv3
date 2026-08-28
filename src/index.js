function getDefaultState() {
  return {
    users: {
      elke: { id: "elke", name: "Elke", xp: 0, password: "elke" },
      martin: { id: "martin", name: "Martin", xp: 0, password: "martin" },
      nikolai: { id: "nikolai", name: "Nikolai", xp: 0, password: "nikolai" },
      amelie: { id: "amelie", name: "Amelie", xp: 0, password: "amelie" }
    },
    adminPassword: "admin",
    reward: "Pizza-Abend 🍕 & Kinogutschein für den Gewinner!",
    penalty: "Spülmaschine ausräumen & Mülldienst für die ganze Woche! 🧹",
    resetDate: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().slice(0, 16),
    tasks: [
      {
        id: "task_1",
        title: "Spülmaschine ausräumen",
        description: "Besteck, Teller und Töpfe ordentlich in die Schränke einräumen.",
        sache: "Haushalt",
        durationMinutes: 15,
        xp: 20,
        createdBy: "admin",
        status: "official",
        creationApprovals: [],
        reservedBy: null,
        reservedAt: null,
        activeUser: null,
        startedAt: null,
        completedBy: null,
        completedAt: null,
        completionApprovals: []
      },
      {
        id: "task_2",
        title: "Müll raustragen & Biotonne leeren",
        description: "Restmüll, Plastik und Biomüll zur Mülltonne bringen.",
        sache: "Sauberkeit",
        durationMinutes: 10,
        xp: 15,
        createdBy: "admin",
        status: "official",
        creationApprovals: [],
        reservedBy: null,
        reservedAt: null,
        activeUser: null,
        startedAt: null,
        completedBy: null,
        completedAt: null,
        completionApprovals: []
      }
    ],
    logs: [
      { id: "log_1", text: "Familien Quest Hub gestartet! Viel Erfolg!", time: new Date().toLocaleTimeString("de-DE") }
    ]
  };
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Content-Type": "application/json"
};

const STORAGE_KEY = "family_xp_state";

async function handleApi(request, env) {
  if (request.method === "OPTIONS") {
    return new Response("", { status: 200, headers: corsHeaders });
  }

  if (request.method === "GET") {
    let raw = await env.FAMILY_XP_KV.get(STORAGE_KEY);
    let data;
    if (!raw) {
      data = getDefaultState();
      await env.FAMILY_XP_KV.put(STORAGE_KEY, JSON.stringify(data));
    } else {
      data = JSON.parse(raw);
    }
    return new Response(JSON.stringify(data), { status: 200, headers: corsHeaders });
  }

  if (request.method === "POST") {
    const body = await request.json();
    if (body && body.state) {
      await env.FAMILY_XP_KV.put(STORAGE_KEY, JSON.stringify(body.state));
      return new Response(JSON.stringify({ success: true, state: body.state }), { status: 200, headers: corsHeaders });
    }
    return new Response(JSON.stringify({ error: "Ungültige Daten" }), { status: 400, headers: corsHeaders });
  }

  return new Response(JSON.stringify({ error: "Methode nicht erlaubt" }), { status: 405, headers: corsHeaders });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api")) {
      try {
        return await handleApi(request, env);
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: corsHeaders });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
