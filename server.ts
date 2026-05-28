import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy initialize Gemini client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY is not configured in environment variables.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// API endpoint for listing optimization
app.post("/api/gemini/optimize", async (req, res) => {
  try {
    const { title, rawDescription, category, condition, targetAudience } = req.body;

    if (!title) {
      return res.status(400).json({ error: "Title is required" });
    }

    let ai;
    try {
      ai = getGeminiClient();
    } catch (err: any) {
      console.warn("Gemini client not initialized:", err.message);
      // Return a structured mockup response so the app remains fully functional
      // but warn the user in the metadata/response that their API key is missing.
      return res.json({
        isMock: true,
        data: {
          title: `[DEMO MODE] ${title.toUpperCase()} (Alta Demanda en Chile)`,
          categoryRecommendation: category || "Tecnología / Accesorios",
          technicalSpecs: [
            { name: "Marca", value: "Generit" },
            { name: "Condición", value: condition === "new" ? "Nuevo" : "Reacondicionado" },
            { name: "Público Objetivo", value: targetAudience || "General" },
            { name: "Origen", value: "Importado" },
            { name: "Garantía de Vendedor", value: "90 días directo con WeSeller" }
          ],
          sellingPoints: [
            "🚀 Envío gratis a todo Chile vía Chilexpress o Blue Express (sujeto a cobertura).",
            "🛡️ Compra asegurada con garantía de satisfacción del importador WeSeller.",
            "📦 Embalaje optimizado de alta resistencia para evitar cualquier daño durante el trayecto.",
            "✔️ Stock real listo para ser despachado de forma inmediata desde nuestras bodegas en Santiago."
          ],
          seoDescription: `¡Optimiza tus ventas con este producto premium! Presentamos un artículo ideal para el mercado chileno. Basado en tus datos preliminares: "${rawDescription || 'Sin descripción previa'}", hemos estructurado esta ficha comercial para potenciar tu conversión en Mercado Libre (Platinum ready), Falabella y Paris.\n\nBeneficios Clave:\n- Alta rotación garantizada con excelente margen de beneficio.\n- Diseñado bajo estocaje estratégico del importador.\n- Listo para integrarse con los operadores logísticos líderes del país.`,
          keywords: ["producto chile", "santiago marketplace", "envio rapido", "mercado libre chile", "falabella", "weseller"]
        },
        warning: "Para activar la optimización real con Inteligencia Artificial, ingresa tu GEMINI_API_KEY en Panel de Secrets > Ajustes del workspace."
      });
    }

    const systemPrompt = `Eres un experto estratega de e-commerce y redacción comercial para la agencia WeSeller en Chile.
Tu misión es optimizar la información de productos recibidos para maximizar las ventas, conversión de clics (CTR) y posicionamiento SEO en marketplaces como Mercado Libre Chile (estilo Platinum), Falabella.com, Ripley y Paris.cl.
Optimiza títulos usando la fórmula de e-commerce exitosa en Chile: [Producto] + [Marca] + [Modelo] + [Características clave] sin agregar palabras de relleno prohibidas (como 'barato', 'mejor', 'increíble', 'regalo', 'envío gratis').
Genera fichas técnicas de características clave y descripciones ricas, persuasivas y profesionales con excelente gramática en Español de Chile. No utilices modismos excesivos, mantén el tono profesional pero local.`;

    const prompt = `Optimiza este producto para marketplaces en Chile:
- Título original: ${title}
- Datos/Descripción preliminar: ${rawDescription || "No provista"}
- Categoría elegida: ${category || "General"}
- Estado del producto: ${condition === "new" ? "Nuevo" : "Usado / Reacondicionado"}
- Audiencia objetiva: ${targetAudience || "Público General"}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: "Un título comercial optimizado de máximo 60 caracteres exactos, estructurado perfectamente para SEO en marketplaces."
            },
            categoryRecommendation: {
              type: Type.STRING,
              description: "La categoría exacta sugerida en Mercado Libre Chile para mayor exposición de algoritmo."
            },
            technicalSpecs: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "Nombre de la especificación técnica (ej. Color, Material, Voltaje)" },
                  value: { type: Type.STRING, description: "Valor de la especificación" }
                }
              },
              description: "Ficha de especificaciones técnicas sugerida (mínimo 4 claves)."
            },
            sellingPoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 a 5 puntos clave de venta que respondan las dudas más recurrentes del comprador chileno, optimizados con emojis profesionales."
            },
            seoDescription: {
              type: Type.STRING,
              description: "Una descripción comercial extendida, clara, estructurada con párrafos legibles que convenza e impulse a añadir al carro de compra."
            },
            keywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "6 palabras clave de búsqueda indispensables redactadas de la forma en que buscan los usuarios chilenos en marketplaces."
            }
          },
          required: ["title", "categoryRecommendation", "technicalSpecs", "sellingPoints", "seoDescription", "keywords"]
        }
      }
    });

    const textResponse = response.text;
    if (!textResponse) {
      throw new Error("No response string from Gemini.");
    }

    const data = JSON.parse(textResponse.trim());
    return res.json({ data, isMock: false });
  } catch (error: any) {
    console.error("Gemini optimization API error:", error);
    return res.status(500).json({ error: error.message || "Failed to call Gemini API" });
  }
});

// Serve health status
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Handle Vite middleware for dev or Serve static assets in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Vite server in development mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`WeSeller client portal server running on node: http://localhost:${PORT}`);
  });
}

startServer();
