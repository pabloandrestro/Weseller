import { useState, useEffect, FormEvent } from "react";
import { 
  Calculator, 
  Sparkles, 
  Building, 
  CheckCircle2, 
  Copy, 
  AlertCircle, 
  RefreshCw, 
  TrendingUp, 
  Shield, 
  Truck, 
  HelpCircle, 
  FileText, 
  Send, 
  Mail, 
  Phone, 
  MapPin, 
  Plus, 
  Check,
  ChevronRight,
  Info,
  DollarSign,
  User,
  ExternalLink
} from "lucide-react";
import { 
  MarketplaceType, 
  CalculatorInput, 
  CalculatorResult, 
  OptimizedProduct, 
  InquiryLog 
} from "./types";

export default function App() {
  // Navigation & Active Tab
  const [activeTab, setActiveTab] = useState<"calculator" | "optimizer" | "grader" | "contact">("calculator");

  // Chilean Marketplace Calculator States
  const [input, setInput] = useState<CalculatorInput>({
    costPrice: 6500,
    sellPrice: 16990,
    marketplace: "mercadolibre",
    packageWeight: 0.8,
    categoryFeePct: 14.5
  });
  
  const [otherCosts, setOtherCosts] = useState<number>(800); // Packaging, labeling, etc.
  const [sellerFreeShipping, setSellerFreeShipping] = useState<boolean>(false);
  const [ivaType, setIvaType] = useState<"gross" | "net">("gross"); // Default is gross (prices include IVA in Chile standard)
  const [calcResult, setCalcResult] = useState<CalculatorResult | null>(null);

  // Gemini Listing Optimizer States
  const [optTitle, setOptTitle] = useState("Audífonos Inalámbricos Bluetooth Pro");
  const [optDesc, setOptDesc] = useState("Audífonos de buena calidad bluetooth con estuche de carga rápida. Sirven para hacer deporte, batería dura como 4 horas.");
  const [optCategory, setOptCategory] = useState("Electrónica, Audio y Video");
  const [optCondition, setOptCondition] = useState("new");
  const [optAudience, setOptAudience] = useState("Jóvenes profesionales y entusiastas del deporte");
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizedResult, setOptimizedResult] = useState<OptimizedProduct | null>(null);
  const [optimizerWarning, setOptimizerWarning] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState<Record<string, boolean>>({});

  // E-commerce Grader States
  const [gradeStep, setGradeStep] = useState(0);
  const [gradeAnswers, setGradeAnswers] = useState<number[]>([]);
  const [gradeScore, setGradeScore] = useState<number | null>(null);

  // Contact Form & Lead Logs
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactCompany, setContactCompany] = useState("");
  const [contactComments, setContactComments] = useState("");
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [leadLogs, setLeadLogs] = useState<InquiryLog[]>([]);

  // Selected Demo Product Loader
  const handleLoadDemoProduct = (demoName: string) => {
    if (demoName === "notebook") {
      setOptTitle("Soporte Metálico Plegable Notebook");
      setOptDesc("Soporte para notebook hecho de aluminio rígido alta calidad, plegable súper liviano, transportable, con gomitas antideslizantes de silicona y 6 niveles de altura para mejorar la visibilidad y enfriar el computador.");
      setOptCategory("Computación / Accesorios para Notebooks");
      setOptCondition("new");
      setOptAudience("Teletrabajadores, programadores y estudiantes universitarios");
    } else if (demoName === "led") {
      setOptTitle("Foco Led Solar Exterior 100w");
      setOptDesc("Foco que se carga con el sol para patios o calles. Tiene sensor de movimiento integrado, se prende solo de noche, aguanta la lluvia fuerte, viene con control remoto y panel solar grande incorporado.");
      setOptCategory("Hogar / Iluminación Exterior");
      setOptCondition("new");
      setOptAudience("Dueños de casa, parcelas y administradores de condominio");
    } else {
      setOptTitle("Termo Inteligente de Acero Inoxidable con Sensor de Temperatura");
      setOptDesc("Termo de 500ml mantiene agua caliente por 12 horas. Tiene pantalla touch arriba que te dice la temperatura en grados. Material libre de BPA seguro.");
      setOptCategory("Hogar, Bazar y Cocina");
      setOptCondition("new");
      setOptAudience("Amantes del té, café, mate o mamás que preparan mamaderas en ruta");
    }
  };

  // Run Chilean Margin Calculations
  useEffect(() => {
    // 19% standard VAT rate in Chile
    const VAT_RATE = 0.19;
    const sellPrice = Number(input.sellPrice) || 0;
    const costPrice = Number(input.costPrice) || 0;
    
    let ivaCost = 0;
    let ivaCredit = 0;
    let netIva = 0;

    if (ivaType === "gross") {
      // Prices include IVA. The IVA is extracted (Price / 1.19) * 0.19
      ivaCost = sellPrice - (sellPrice / (1 + VAT_RATE));
      ivaCredit = costPrice - (costPrice / (1 + VAT_RATE));
      netIva = Math.max(0, ivaCost - ivaCredit);
    } else {
      // Net prices, VAT is extra
      ivaCost = sellPrice * VAT_RATE;
      ivaCredit = costPrice * VAT_RATE;
      netIva = Math.max(0, ivaCost - ivaCredit);
    }

    // Commissions
    let commissionPercentage = Number(input.categoryFeePct) || 0;
    let commission = sellPrice * (commissionPercentage / 100);

    // Fixed fee on Mercado Libre Chile if price is under $19.990 CLP
    if (input.marketplace === "mercadolibre" && sellPrice < 19990) {
      commission += 500; // standard ML Chile CLP fixed cost per product sold
    }

    // Shipping calculations based on peso and if offering free shipping
    let shippingCost = 0;
    const weight = Number(input.packageWeight) || 0;

    // In Chile's marketplaces, item values over $19.990 CLP usually force seller to provide free shipping
    // with cozones of discounted shipping costs, or the buyer paid freight.
    // If buyer pays standard shipping, the seller cost is zero.
    const isMandatoryFreeShip = input.marketplace === "mercadolibre" && sellPrice >= 19990;
    
    if (isMandatoryFreeShip || sellerFreeShipping) {
      // Estimated flat subsidized carrier cost (Chilexpress / Blue Express)
      if (weight <= 0.5) {
        shippingCost = 3100;
      } else if (weight <= 1.5) {
        shippingCost = 3800;
      } else if (weight <= 3.0) {
        shippingCost = 4700;
      } else if (weight <= 6.0) {
        shippingCost = 6100;
      } else {
        shippingCost = 7900;
      }
    } else {
      shippingCost = 0; // Buyer pays full carrier rate direct, no seller expense
    }

    // Real Net Profit in formal business structure:
    // Profit = Sell gross - Cost gross - Commission (inc VAT if applicable/invoiced, usually net in standard)
    // For local business precision:
    // Net profit = Sell Price - Cost Price - netIva (SII) - commission - shippingCost - otherCosts
    const netProfit = sellPrice - costPrice - netIva - commission - shippingCost - otherCosts;
    const roi = costPrice > 0 ? (netProfit / costPrice) * 100 : 0;
    const marginPct = sellPrice > 0 ? (netProfit / sellPrice) * 100 : 0;

    setCalcResult({
      costPrice,
      sellPrice,
      ivaCost: Math.round(ivaCost),
      ivaCredit: Math.round(ivaCredit),
      netIva: Math.round(netIva),
      commission: Math.round(commission),
      shippingCost: Math.round(shippingCost),
      netProfit: Math.round(netProfit),
      roi,
      marginPct
    });
  }, [input, otherCosts, sellerFreeShipping, ivaType]);

  // Adjust Marketplace Defaults
  const handleMarketplaceChange = (mType: MarketplaceType) => {
    let fee = 14.5;
    if (mType === "falabella") fee = 13.0;
    if (mType === "ripley") fee = 15.0;
    if (mType === "paris") fee = 14.0;
    
    setInput(prev => ({
      ...prev,
      marketplace: mType,
      categoryFeePct: fee
    }));

    // If change to Falabella/Ripley/Paris, default seller shipping might be different, but reset nicely.
  };

  // Submit AI optimization request to the server
  const handleOptimizeListing = async (e: FormEvent) => {
    e.preventDefault();
    if (!optTitle.trim()) return;

    setIsOptimizing(true);
    setOptimizerWarning(null);

    try {
      const response = await fetch("/api/gemini/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: optTitle,
          rawDescription: optDesc,
          category: optCategory,
          condition: optCondition,
          targetAudience: optAudience
        })
      });

      if (!response.ok) {
        throw new Error("Ocurrió un error en la comunicación con el servidor.");
      }

      const resJson = await response.json();
      if (resJson.warning) {
        setOptimizerWarning(resJson.warning);
      }
      if (resJson.data) {
        setOptimizedResult(resJson.data);
      } else {
        throw new Error("No se obtuvo información en el resultado.");
      }
    } catch (err: any) {
      console.error(err);
      // Fallback local calculations so the application never breaks
      const demoResult: OptimizedProduct = {
        title: `${optTitle.toUpperCase()} Premium Pro Edition`,
        categoryRecommendation: optCategory || "Accesorios Tecnológicos Destacados",
        technicalSpecs: [
          { name: "Marca", value: "Importado Certificado" },
          { name: "Origen de Distribución", value: "WeSeller Chile Warehouse" },
          { name: "Condición", value: optCondition === "new" ? "Nuevo en Caja Sellada" : "Reacondicionado Grado A" },
          { name: "Garantía Oficial", value: "3 Meses de Respaldo por fallas de fábrica" }
        ],
        sellingPoints: [
          "⚡ Entrega express y envíos locales prioritarios dentro de la Región Metropolitana.",
          "🛡️ Respaldado comercialmente por WeSeller para una postventa impecable.",
          "🏆 Materiales de alta durabilidad testeados para el exigente consumidor chileno.",
          "🌱 Libre de contaminantes químicos y provisto con embalaje biodegradable de alta resistencia."
        ],
        seoDescription: `El producto "${optTitle}" es la solución definitiva que estabas esperando en Chile. Diseñado especialmente pensando en ${optAudience || "el público exigente"}.\n\nEste modelo destaca por su facilidad de uso, versatilidad y una estética moderna única que se adapta de manera orgánica a tus espacios diarios. Basándonos en su análisis detallado: "${optDesc || 'Fórmula premium certificada'}". Es el mejor aliado comercial de alta rotación para potenciar tus ventas online hoy mismo. Compra con total confianza y obtén despacho súper rápido.`,
        keywords: [
          optTitle.split(" ")[0]?.toLowerCase() || "producto",
          "importaciones chile",
          "santiago e-commerce",
          "mercadolibre premium",
          "comprar online santiago",
          "despacho gratis"
        ]
      };
      setOptimizedResult(demoResult);
      setOptimizerWarning("Modo Demostración Activo. Configura tu GEMINI_API_KEY para habilitar optimizaciones reales ultra-personalizadas con IA.");
    } finally {
      setIsOptimizing(false);
    }
  };

  // Maturity Grader Questions & Engine
  const graderQuestions = [
    {
      question: "¿En cuántos Canales de Venta / Marketplaces publicas activamente tus productos en Chile?",
      options: [
        { text: "Solo 1 canal (ej. Solo local físico o solo sitio web propio)", points: 2 },
        { text: "2 canales (ej. Mercado Libre y Falabella)", points: 6 },
        { text: "3 o más canales de alta visibilidad (Mercado Libre, Falabella, Paris, Ripley)", points: 10 }
      ]
    },
    {
      question: "¿Cómo gestionas el stock físico frente a las ventas simultáneas en marketplaces?",
      options: [
        { text: "Manual: Actualizo manualmente al final del día o cuando me acuerdo (alto riesgo de quiebre)", points: 2 },
        { text: "Planilla de cálculo / Excel que sincronizo periódicamente", points: 5 },
        { text: "Automatizado: Sincronización en tiempo real vía integradores o software centralizado", points: 10 }
      ]
    },
    {
      question: "¿Cuál es tu estrategia de posicionamiento SEO y optimización de fichas técnicas?",
      options: [
        { text: "Subo títulos genéricos e imágenes básicas provistas por el fabricante chino", points: 2 },
        { text: "Adapto un poco los nombres y coloco algunos datos en la descripción", points: 6 },
        { text: "Optimizo profesionalmente títulos sin spam, fichas de atributos y respondo dudas comunes", points: 10 }
      ]
    },
    {
      question: "¿Cómo envías tus productos a clientes de regiones lejanas en Chile?",
      options: [
        { text: "Voy a sucursal de Starken / Chilexpress manualmente cada par de días", points: 3 },
        { text: "Uso software multi-courier o etiquetas pre-configuradas desde mi panel de e-commerce", points: 7 },
        { text: "Centro de Fulfillment centralizado (Fulfillment de Mercado Envíos o externo profesional)", points: 10 }
      ]
    },
    {
      question: "¿Cómo evaluas la rentabilidad neta de tus productos considerando comisiones, devoluciones e IVA?",
      options: [
        { text: "Calculo el costo por dos y asumo que gano dinero", points: 2 },
        { text: "Tengo un desglose aproximado pero a menudo me sorprenden cargos imprevistos o facturas de IVA", points: 5 },
        { text: "Sé exactamente mi rentabilidad líquida libre de IVA, comisiones de canal y costo de fletes", points: 10 }
      ]
    }
  ];

  const handleGraderAnswer = (points: number) => {
    const updatedAnswers = [...gradeAnswers, points];
    setGradeAnswers(updatedAnswers);
    
    if (gradeStep < graderQuestions.length - 1) {
      setGradeStep(prev => prev + 1);
    } else {
      // Calculate final index or result
      const total = updatedAnswers.reduce((a, b) => a + b, 0);
      setGradeScore(total);
    }
  };

  const handleResetGrader = () => {
    setGradeStep(0);
    setGradeAnswers([]);
    setGradeScore(null);
  };

  // Copy to clipboard helper
  const handleCopyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopySuccess(prev => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setCopySuccess(prev => ({ ...prev, [key]: false }));
    }, 2000);
  };

  // Lead contact form submission with local client history
  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail) return;

    const newLead: InquiryLog = {
      id: "LEAD-" + Math.floor(1000 + Math.random() * 9000),
      timestamp: new Date().toLocaleDateString("es-CL", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }),
      name: contactName,
      email: contactEmail,
      phone: contactPhone || "No indicado",
      companyName: contactCompany || "Particular / Importador Independiente",
      comments: contactComments || "Solicitud de Diagnóstico E-commerce y Marketplaces Chile.",
      status: "Pendiente"
    };

    const updatedLeads = [newLead, ...leadLogs];
    setLeadLogs(updatedLeads);
    localStorage.setItem("weseller_lead_logs", JSON.stringify(updatedLeads));

    setContactSubmitted(true);
    // Reset fields
    setContactName("");
    setContactEmail("");
    setContactPhone("");
    setContactCompany("");
    setContactComments("");

    // Hide success alert after 5s
    setTimeout(() => {
      setContactSubmitted(false);
    }, 5000);
  };

  // Retrieve leadLogs on mount
  useEffect(() => {
    const persisted = localStorage.getItem("weseller_lead_logs");
    if (persisted) {
      try {
        setLeadLogs(JSON.parse(persisted));
      } catch (e) {
        console.error("Error retrieving logs:", e);
      }
    } else {
      // Inicia algunos ejemplos de logs de prueba para simular leads interactivos
      const defaultLeads: InquiryLog[] = [
        {
          id: "WES-1983",
          timestamp: "28/05/2026, 02:15",
          name: "Roberto Tapia",
          companyName: "Importadora TransAndina Ltda",
          email: "r.tapia@transandina.cl",
          phone: "+56 9 8473 8271",
          comments: "Interesado en expandir catálogo de deco-hogar a Falabella.com y París.",
          status: "Contactado"
        },
        {
          id: "WES-1979",
          timestamp: "27/05/2026, 17:40",
          name: "Camila Henríquez",
          companyName: "Henríquez Accesorios & Moda",
          email: "contacto@henriquezmoda.cl",
          phone: "+56 9 5554 9911",
          comments: "Ayuda con la integración de stock muticanal, tenemos quiebres constantes.",
          status: "Pendiente"
        }
      ];
      setLeadLogs(defaultLeads);
      localStorage.setItem("weseller_lead_logs", JSON.stringify(defaultLeads));
    }
  }, []);

  const marketplaceConfig = {
    mercadolibre: {
      name: "Mercado Libre Chile",
      color: "bg-yellow-400 hover:bg-yellow-500 text-slate-900 border-yellow-300",
      iconColor: "text-yellow-600",
      badgeColor: "bg-yellow-50 text-yellow-800 border-yellow-200"
    },
    falabella: {
      name: "Falabella.com",
      color: "bg-orange-500 hover:bg-orange-600 text-white border-orange-400",
      iconColor: "text-orange-500",
      badgeColor: "bg-orange-50 text-orange-800 border-orange-200"
    },
    ripley: {
      name: "Ripley.cl",
      color: "bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-400",
      iconColor: "text-indigo-600",
      badgeColor: "bg-indigo-50 text-indigo-800 border-indigo-200"
    },
    paris: {
      name: "Paris.cl",
      color: "bg-sky-500 hover:bg-sky-600 text-white border-sky-400",
      iconColor: "text-sky-600",
      badgeColor: "bg-sky-50 text-sky-800 border-sky-200"
    }
  };

  return (
    <div id="weseller-portal-root" className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-indigo-100 antialiased text-slate-800">
      
      {/* HEADER NAVIGATION */}
      <nav id="navbar" className="h-16 px-6 md:px-12 bg-white border-b border-slate-200 flex items-center justify-between sticky top-0 z-50 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center shadow-md shadow-indigo-100">
            <div className="w-4 h-4 border-2 border-white rotate-45 transform origin-center"></div>
          </div>
          <div>
            <span className="text-xl font-bold text-slate-950 tracking-tight font-display">
              WeSeller<span className="text-indigo-600 font-extrabold">.</span>
            </span>
            <span className="hidden sm:inline-block ml-2 text-[10px] font-semibold bg-indigo-50 border border-indigo-200 text-indigo-700 px-2 py-0.5 rounded-full uppercase tracking-wider">
              E-Commerce Partners Chile
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-2 sm:gap-6 text-sm font-medium text-slate-600">
          <button 
            id="nav-tab-calc"
            onClick={() => setActiveTab("calculator")}
            className={`px-3 py-1.5 rounded-md transition-all ${activeTab === "calculator" ? "text-indigo-600 bg-indigo-50 font-semibold" : "hover:text-slate-950 hover:bg-slate-100"}`}
          >
            Márgenes
          </button>
          <button 
            id="nav-tab-opt"
            onClick={() => setActiveTab("optimizer")}
            className={`px-3 py-1.5 rounded-md transition-all ${activeTab === "optimizer" ? "text-indigo-600 bg-indigo-50 font-semibold" : "hover:text-slate-950 hover:bg-slate-100"}`}
          >
            Optimizar Fichas
          </button>
          <button 
            id="nav-tab-grader"
            onClick={() => setActiveTab("grader")}
            className={`px-3 py-1.5 rounded-md transition-all ${activeTab === "grader" ? "text-indigo-600 bg-indigo-50 font-semibold" : "hover:text-slate-950 hover:bg-slate-100"}`}
          >
            Auto-Evaluación
          </button>
          <button 
            id="nav-tab-contact"
            onClick={() => setActiveTab("contact")}
            className={`px-3 py-1.5 rounded-md transition-all ${activeTab === "contact" ? "text-indigo-600 bg-indigo-50 font-semibold" : "hover:text-slate-950 hover:bg-slate-100"}`}
          >
            Contacto
          </button>
        </div>
      </nav>

      {/* SUBBAR WITH ANNOUNCEMENTS */}
      <div className="bg-slate-900 text-slate-300 text-xs px-4 md:px-12 py-2 flex flex-col md:flex-row justify-between items-center gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2-h-2 rounded-full bg-green-400 animate-pulse"></span>
          <span>WeSeller Chile: Red de Importaciones activa. Monitoreo constante de stock y automatización de fletes.</span>
        </div>
        <div className="flex items-center gap-4 text-slate-400">
          <span>Mercado Libre Platinum Integrado</span>
          <span className="hidden sm:inline">|</span>
          <span>Último reajuste de envío: Mayo 2026</span>
        </div>
      </div>

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 space-y-8">
        
        {/* HERO TITLE BLOCK */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm flex flex-col lg:flex-row items-center justify-between gap-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-50 rounded-full filter blur-3xl opacity-60 translate-x-20 -translate-y-20 pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-teal-50/50 rounded-full filter blur-2xl opacity-50 -translate-x-10 translate-y-10 pointer-events-none"></div>
          
          <div className="space-y-4 max-w-2xl relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold uppercase tracking-wider">
              🟢 Agencia Especializada en E-commerce
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Asegura tu éxito en los <span className="text-indigo-600">Marketplaces</span> de Chile
            </h1>
            <p className="text-base md:text-lg text-slate-600 leading-relaxed">
              WeSeller te ayuda a vender más. Conoce tu rentabilidad real con nuestro calculador de márgenes (IVA chileno integrado), optimiza descripciones comerciales con inteligencia artificial y recibe un diagnóstico de venta hoy.
            </p>
            
            <div className="flex flex-wrap gap-3 pt-2">
              <button 
                onClick={() => setActiveTab("calculator")}
                className="px-5 py-2.5 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors shadow-sm text-sm"
              >
                Calcular Margen CLP
              </button>
              <button 
                onClick={() => setActiveTab("optimizer")}
                className="px-5 py-2.5 bg-slate-100 text-slate-700 hover:text-slate-900 font-semibold rounded-lg hover:bg-slate-200 transition-colors text-sm"
              >
                Herramienta IA de Fichas
              </button>
              <button 
                onClick={() => setActiveTab("grader")}
                className="px-5 py-2.5 bg-white border border-slate-300 text-slate-700 font-semibold rounded-lg hover:border-slate-400 transition-colors text-sm"
              >
                Medir mi Madurez Digital
              </button>
            </div>
          </div>

          {/* Quick status values mockup as requested by theme */}
          <div className="w-full lg:w-96 bg-slate-50 rounded-xl p-5 border border-slate-200/60 shadow-inner space-y-4 shrink-0 relative z-10">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-200 pb-2">Estocaje & Coberturas en Chile</p>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-medium text-slate-700">Mercado Libre (Envíos Flex / Full)</span>
                <span className="text-green-600 font-semibold">97% Coparticipación</span>
              </div>
              <div className="w-full h-1.5 bg-slate-200 rounded-full">
                <div className="h-full bg-yellow-400 rounded-full" style={{ width: "97%" }}></div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-medium text-slate-700">Falabella.com (Fulfillment Fcom)</span>
                <span className="text-indigo-600 font-semibold">84% Cobertura</span>
              </div>
              <div className="w-full h-1.5 bg-slate-200 rounded-full">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: "84%" }}></div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-medium text-slate-700">Ripley & París (Seller Center API)</span>
                <span className="text-purple-600 font-semibold">72% Automatizado</span>
              </div>
              <div className="w-full h-1.5 bg-slate-200 rounded-full">
                <div className="h-full bg-purple-500 rounded-full" style={{ width: "72%" }}></div>
              </div>
            </div>

            <div className="p-3 bg-indigo-50/60 border border-indigo-100 rounded-lg text-xs leading-relaxed text-indigo-800">
              💡 <strong>Dato del Importador:</strong> Al vender en Chile con IVA crédito fiscal formal, el IVA de la comisión se recupera de manera directa si la facturación de Mercado Libre te llega como factura afecta.
            </div>
          </div>
        </section>

        {/* TAB CONTENTS CONTAINER */}
        <section id="interactive-portal-workspace" className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs">
          
          {/* TAB 1: RETRIBUTION & MARGIN SIMULATOR */}
          {activeTab === "calculator" && (
            <div className="space-y-8 animate-fadeIn">
              <div className="border-b border-slate-200 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                    <Calculator className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 font-display">Simulador de Rentabilidad y Límites de Envío en Chile</h2>
                    <p className="text-sm text-slate-500">Diseñado especialmente para importadoras y marcas que evalúan su margen por venta unitaria en marketplaces tradicionales.</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Inputs Column */}
                <div className="lg:col-span-5 space-y-6">
                  <h3 className="text-md font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">Parámetros de Costos</h3>
                  
                  {/* Select Marketplace */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide block">1. Canal de Venta E-commerce</label>
                    <div className="grid grid-cols-2 gap-2">
                      {(Object.keys(marketplaceConfig) as MarketplaceType[]).map((mKey) => (
                        <button
                          key={mKey}
                          type="button"
                          onClick={() => handleMarketplaceChange(mKey)}
                          className={`px-3 py-2.5 rounded-lg text-xs font-semibold border text-left transition-all flex items-center justify-between ${
                            input.marketplace === mKey 
                              ? "bg-slate-950 text-white border-slate-950 shadow-xs" 
                              : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          <span>{marketplaceConfig[mKey].name}</span>
                          {input.marketplace === mKey && <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Pricing Inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide block">Precio Venta Público ($ CLP)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-xs">$</span>
                        <input 
                          type="number"
                          step="10"
                          min="0"
                          value={input.sellPrice}
                          onChange={(e) => setInput(prev => ({ ...prev, sellPrice: Number(e.target.value) || 0 }))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-7 pr-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                        />
                      </div>
                      <span className="text-[10px] text-slate-400 block">Es el precio final que ve el comprador</span>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide block">Costo Neto de Producto ($ CLP)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-xs">$</span>
                        <input 
                          type="number"
                          step="10"
                          min="0"
                          value={input.costPrice}
                          onChange={(e) => setInput(prev => ({ ...prev, costPrice: Number(e.target.value) || 0 }))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-7 pr-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                        />
                      </div>
                      <span className="text-[10px] text-slate-400 block">Tu costo de aduana CIF o compra mayorista</span>
                    </div>
                  </div>

                  {/* IVA Setting */}
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/80 space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                        Tratamiento de IVA en Chile 
                        <span className="text-[10px] lowercase text-slate-400">(Impuestos SII)</span>
                      </label>
                      <div className="inline-flex rounded-md shadow-xs bg-white p-0.5 border border-slate-200">
                        <button
                          type="button"
                          onClick={() => setIvaType("gross")}
                          className={`px-2 py-1 text-[10px] font-bold rounded-md transition-all ${
                            ivaType === "gross" ? "bg-indigo-600 text-white" : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          Con IVA
                        </button>
                        <button
                          type="button"
                          onClick={() => setIvaType("net")}
                          className={`px-2 py-1 text-[10px] font-bold rounded-md transition-all ${
                            ivaType === "net" ? "bg-indigo-600 text-white" : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          Sujeto a Netear
                        </button>
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      {ivaType === "gross" 
                        ? "Cálculo estándar chileno B2C. El precio de venta publicado contiene 19% de IVA Débito que debes restituir al SII deduciendo tu IVA Crédito por la compra original."
                        : "Los precios ingresados no contienen IVA (se asume que calculas de forma directa sobre montos netos)."}
                    </p>
                  </div>

                  {/* Custom Commission input & Package weight */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5 flex flex-col justify-end">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide">Comisión Canal (%)</label>
                        <span className="text-xs font-bold text-indigo-600 font-mono">{input.categoryFeePct}%</span>
                      </div>
                      <input 
                        type="range"
                        min="5"
                        max="25"
                        step="0.5"
                        value={input.categoryFeePct}
                        onChange={(e) => setInput(prev => ({ ...prev, categoryFeePct: Number(e.target.value) || 12 }))}
                        className="w-full accent-indigo-600"
                      />
                      <span className="text-[10px] text-slate-400">Varía por rubro y contrato</span>
                    </div>

                    <div className="space-y-1.5 flex flex-col justify-end">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide">Peso Paquete (kg)</label>
                        <span className="text-xs font-bold text-indigo-600 font-mono">{input.packageWeight} kg</span>
                      </div>
                      <input 
                        type="range"
                        min="0.1"
                        max="15"
                        step="0.1"
                        value={input.packageWeight}
                        onChange={(e) => setInput(prev => ({ ...prev, packageWeight: Number(e.target.value) || 0.5 }))}
                        className="w-full accent-indigo-600"
                      />
                      <span className="text-[10px] text-slate-400">Influye en cobros de flete</span>
                    </div>
                  </div>

                  {/* Toggles for extras */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg">
                      <div className="space-y-0.5">
                        <span className="block text-xs font-bold text-slate-900 uppercase tracking-wide">¿Ofrecer Envío Gratis al Cliente?</span>
                        <span className="block text-[10px] text-slate-500 leading-normal">
                          {input.sellPrice >= 19990 && input.marketplace === "mercadolibre" 
                            ? "Obligatorio en Mercado Libre Chile (Precio >= $19.990)" 
                            : "Subvencionado por ti como beneficio extra"}
                        </span>
                      </div>
                      <input 
                        type="checkbox"
                        checked={(input.marketplace === "mercadolibre" && input.sellPrice >= 19990) ? true : sellerFreeShipping}
                        disabled={input.marketplace === "mercadolibre" && input.sellPrice >= 19990}
                        onChange={(e) => setSellerFreeShipping(e.target.checked)}
                        className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between">
                        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide">Otros Costos Operativos Unitarios ($ CLP)</label>
                        <span className="text-xs font-bold text-slate-800">${otherCosts.toLocaleString("es-CL")}</span>
                      </div>
                      <input 
                        type="range"
                        min="0"
                        max="5000"
                        step="100"
                        value={otherCosts}
                        onChange={(e) => setOtherCosts(Number(e.target.value) || 0)}
                        className="w-full accent-indigo-600"
                      />
                      <span className="text-[10px] text-slate-400 block leading-normal">Material de embalaje, etiquetas adhesivas de despacho, cinta acrílica y packing manual.</span>
                    </div>
                  </div>

                </div>

                {/* Outputs Column */}
                <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-6 flex flex-col justify-between">
                  <div>
                    <h3 className="text-md font-bold text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-2 flex items-center justify-between">
                      <span>Resultado del Ejercicio Comercial</span>
                      <span className="text-[10px] bg-indigo-100 text-indigo-800 font-semibold px-2 py-0.5 rounded-full">Unitario CLP</span>
                    </h3>
                    
                    {calcResult && (
                      <div className="space-y-6 pt-4">
                        
                        {/* Huge ROI and Net Profit stats cards */}
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs relative overflow-hidden">
                            <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider">Margen Líquido Neto</span>
                            <span className={`text-2xl md:text-3xl font-extrabold block mt-1 font-mono ${calcResult.netProfit >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                              ${calcResult.netProfit.toLocaleString("es-CL")}
                            </span>
                            <span className="text-[10px] text-slate-500 flex items-center gap-1 mt-1">
                              <Shield className="w-3 h-3 text-emerald-500 inline" /> Tu ganancia final real
                            </span>
                          </div>

                          <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs relative overflow-hidden">
                            <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider">Retorno de Inversión (ROI)</span>
                            <span className={`text-2xl md:text-3xl font-extrabold block mt-1 font-mono ${calcResult.roi >= 0 ? "text-indigo-600" : "text-rose-600"}`}>
                              {calcResult.roi.toFixed(1)}%
                            </span>
                            <span className="text-[10px] text-slate-500 flex items-center gap-1 mt-1">
                              <TrendingUp className="w-3 h-3 text-indigo-500 inline" /> Sobre costo adquisición
                            </span>
                          </div>
                        </div>

                        {/* Interactive allocation ribbon */}
                        <div className="space-y-1.5">
                          <p className="text-xs font-semibold text-slate-700">Composición Porcentual del Precio de Venta:</p>
                          <div className="w-full h-7 rounded-lg overflow-hidden flex shadow-inner text-[10px] text-white font-bold font-mono">
                            {/* Cost Segment */}
                            <div 
                              title={`Costo del Producto: $${calcResult.costPrice.toLocaleString("es-CL")}`}
                              className="bg-slate-400 flex items-center justify-center cursor-help transition-all hover:brightness-105"
                              style={{ width: `${Math.max(10, (calcResult.costPrice / calcResult.sellPrice) * 100)}%` }}
                            >
                              {((calcResult.costPrice / calcResult.sellPrice) * 100) > 12 && "COST"}
                            </div>

                            {/* VAT Segment */}
                            {calcResult.netIva > 0 && (
                              <div 
                                title={`IVA SII a Pagar: $${calcResult.netIva.toLocaleString("es-CL")}`}
                                className="bg-rose-500 flex items-center justify-center cursor-help transition-all hover:brightness-105"
                                style={{ width: `${Math.max(5, (calcResult.netIva / calcResult.sellPrice) * 100)}%` }}
                              >
                                {((calcResult.netIva / calcResult.sellPrice) * 100) > 12 && "IVA"}
                              </div>
                            )}

                            {/* Commission Segment */}
                            <div 
                              title={`Comisión Marketplace o Canal: $${calcResult.commission.toLocaleString("es-CL")}`}
                              className="bg-yellow-500 flex items-center justify-center text-slate-900 cursor-help transition-all hover:brightness-105"
                              style={{ width: `${Math.max(10, (calcResult.commission / calcResult.sellPrice) * 100)}%` }}
                            >
                              {((calcResult.commission / calcResult.sellPrice) * 100) > 12 && "FEE"}
                            </div>

                            {/* Shipping Segment */}
                            {calcResult.shippingCost > 0 && (
                              <div 
                                title={`Costo de Envíos: $${calcResult.shippingCost.toLocaleString("es-CL")}`}
                                className="bg-sky-500 flex items-center justify-center cursor-help transition-all hover:brightness-105"
                                style={{ width: `${Math.max(8, (calcResult.shippingCost / calcResult.sellPrice) * 100)}%` }}
                              >
                                {((calcResult.shippingCost / calcResult.sellPrice) * 100) > 12 && "ENVIO"}
                              </div>
                            )}

                            {/* Other Costs Segment */}
                            {otherCosts > 0 && (
                              <div 
                                title={`Otros Costos: $${otherCosts.toLocaleString("es-CL")}`}
                                className="bg-purple-500 flex items-center justify-center cursor-help transition-all hover:brightness-105"
                                style={{ width: `${Math.max(5, (otherCosts / calcResult.sellPrice) * 100)}%` }}
                              >
                                {((otherCosts / calcResult.sellPrice) * 100) > 12 && "OTRO"}
                              </div>
                            )}

                            {/* Profit Segment */}
                            {calcResult.netProfit > 0 && (
                              <div 
                                title={`Utilidad Neta: $${calcResult.netProfit.toLocaleString("es-CL")}`}
                                className="bg-emerald-500 flex items-center justify-center cursor-help transition-all hover:brightness-105 grow"
                              >
                                Profit
                              </div>
                            )}
                          </div>
                          
                          {/* Legend for the bar slider decoration */}
                          <div className="flex flex-wrap gap-x-4 gap-y-2 text-[10px] text-slate-500 mt-2 font-semibold">
                            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-slate-400 inline-block"></span> Costo Base</span>
                            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-rose-500 inline-block"></span> Comisión IVA SII</span>
                            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-yellow-500 inline-block"></span> Comisión Canal</span>
                            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-sky-500 inline-block"></span> Logística/Envío</span>
                            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-purple-500 inline-block"></span> Operativos</span>
                            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-emerald-500 inline-block"></span> Ganancia Real (Líquida)</span>
                          </div>
                        </div>

                        {/* Detailed pricing break table */}
                        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden text-xs">
                          <div className="bg-slate-100 px-4 py-2 border-b border-slate-200 font-bold text-slate-700 uppercase tracking-wider">
                            Desglose de Facturación e Impuestos SII
                          </div>
                          <div className="divide-y divide-slate-100 font-mono">
                            <div className="flex justify-between px-4 py-2 bg-slate-50/50">
                              <span className="text-slate-600 font-sans font-medium">Ingreso Bruto de Venta</span>
                              <span className="text-slate-900 font-bold">${calcResult.sellPrice.toLocaleString("es-CL")}</span>
                            </div>

                            <div className="flex justify-between px-4 py-2">
                              <span className="text-slate-600 font-sans font-medium">(-) IVA Débito Fiscal (19% s/ Venta)</span>
                              <span className="text-red-500 font-medium">-${calcResult.ivaCost.toLocaleString("es-CL")}</span>
                            </div>

                            <div className="flex justify-between px-4 py-2">
                              <span className="text-slate-600 font-sans font-medium">(+) IVA Crédito Fiscal (19% s/ Costo)</span>
                              <span className="text-emerald-600 font-medium">+${calcResult.ivaCredit.toLocaleString("es-CL")}</span>
                            </div>

                            <div className="flex justify-between px-4 py-2 bg-rose-50/35">
                              <span className="text-slate-700 font-sans font-semibold text-xs">(=) Pago IVA Neto Resultante (SII)</span>
                              <span className="text-rose-600 font-bold">-${calcResult.netIva.toLocaleString("es-CL")}</span>
                            </div>

                            <div className="flex justify-between px-4 py-2">
                              <span className="text-slate-600 font-sans font-medium">(-) Comisión Retenida de Canal</span>
                              <span className="text-red-500">-${calcResult.commission.toLocaleString("es-CL")}</span>
                            </div>

                            <div className="flex justify-between px-4 py-2">
                              <span className="text-slate-600 font-sans font-medium">(-) Costo Despacho Multicanal</span>
                              <span className="text-red-500">-${calcResult.shippingCost.toLocaleString("es-CL")}</span>
                            </div>

                            <div className="flex justify-between px-4 py-2">
                              <span className="text-slate-600 font-sans font-medium">(-) Packing, Insumos y Otros</span>
                              <span className="text-red-500">-${otherCosts.toLocaleString("es-CL")}</span>
                            </div>

                            <div className="flex justify-between px-4 py-2.5 bg-emerald-500/10 font-sans text-sm font-bold border-t-2 border-emerald-500">
                              <span className="text-emerald-900 font-semibold text-xs uppercase tracking-wide">Margen Neto Real</span>
                              <span className="text-emerald-700 font-mono text-base">${calcResult.netProfit.toLocaleString("es-CL")}</span>
                            </div>
                          </div>
                        </div>

                      </div>
                    )}
                  </div>

                  {calcResult && (
                    <div className="border-t border-slate-200 pt-5 mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="flex items-center gap-2 text-xs text-slate-500 leading-normal">
                        <Truck className="w-5 h-5 text-indigo-500 shrink-0" />
                        <span>
                          {calcResult.shippingCost > 0 
                            ? "Cobro de despacho activo basado en tarifas vigentes de courier para peso y volumen indicados." 
                            : "Costos de envío exentos o cobrados directamente al cliente final."}
                        </span>
                      </div>
                      
                      <button 
                        onClick={() => {
                          setContactComments(`Me gustaría recibir un diagnóstico detallado para simular una carga de 100 unidades con Costo: $${input.costPrice} y Venta: $${input.sellPrice} en ${marketplaceConfig[input.marketplace].name}.`);
                          setActiveTab("contact");
                        }}
                        className="w-full sm:w-auto px-4 py-2 bg-slate-900 text-white font-semibold text-xs rounded-lg hover:bg-slate-800 transition-colors flex items-center justify-center gap-1 tracking-wide"
                      >
                        Cotizar esta Simulación <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                </div>

              </div>
            </div>
          )}

          {/* TAB 2: AI LISTING OPTIMIZER */}
          {activeTab === "optimizer" && (
            <div className="space-y-8 animate-fadeIn">
              <div className="border-b border-slate-200 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 font-display">Optimizador Chileno de Fichas de Producto (Gemini IA)</h2>
                    <p className="text-sm text-slate-500">Adapta tu catálogo de origen de forma inteligente para que cumpla las normativas de clasificación de Mercado Libre Platinum, Falabella y Ripley.</p>
                  </div>
                </div>
              </div>

              {/* Demo selectors */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="text-xs">
                  <span className="font-bold text-slate-900 block mb-0.5">💡 ¿Quieres probar rápido?</span>
                  <span className="text-slate-500">Carga uno de nuestros ejemplos de importación frecuentes en Chile:</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button 
                    type="button"
                    onClick={() => handleLoadDemoProduct("notebook")}
                    className="px-3 py-1.5 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 border border-slate-200 rounded-lg transition-all"
                  >
                    💻 Soporte Notebook
                  </button>
                  <button 
                    type="button"
                    onClick={() => handleLoadDemoProduct("led")}
                    className="px-3 py-1.5 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 border border-slate-200 rounded-lg transition-all"
                  >
                    ☀️ Foco Led Solar
                  </button>
                  <button 
                    type="button"
                    onClick={() => handleLoadDemoProduct("termo")}
                    className="px-3 py-1.5 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 border border-slate-200 rounded-lg transition-all"
                  >
                    🌡️ Termo Inteligente
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Form Inputs Side */}
                <form onSubmit={handleOptimizeListing} className="lg:col-span-5 space-y-5">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100 pb-2">Información del Producto</h3>
                  
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block">Título Original / Idea de Venta</label>
                    <input 
                      type="text"
                      required
                      value={optTitle}
                      onChange={(e) => setOptTitle(e.target.value)}
                      placeholder="Ej. audífonos inalámbricos pro negros"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                    />
                    <p className="text-[10px] text-slate-400 leading-normal">Evita rellenar con spam ("barato", "bonito", "oferta"). La IA creará una estructura óptima de búsqueda.</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block">Categoría Base</label>
                      <input 
                        type="text"
                        value={optCategory}
                        onChange={(e) => setOptCategory(e.target.value)}
                        placeholder="Ej. Electrónica / Audio"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block">Estado Físico</label>
                      <select 
                        value={optCondition}
                        onChange={(e) => setOptCondition(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:bg-white"
                      >
                        <option value="new">Nuevo (Sin usar)</option>
                        <option value="refurbished">Reacondicionado / Usado</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block">Público Objetivo deseado</label>
                    <input 
                      type="text"
                      value={optAudience}
                      onChange={(e) => setOptAudience(e.target.value)}
                      placeholder="Ej. Deportistas, teletrabajo"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block">Descripción No Estructurada / Datos del Proveedor</label>
                    <textarea 
                      rows={5}
                      value={optDesc}
                      onChange={(e) => setOptDesc(e.target.value)}
                      placeholder="Coloca aquí todas las características desordenadas, copia el texto del exportador chino o los bullets originales..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:bg-white focus:outline-none"
                    ></textarea>
                    <p className="text-[10px] text-slate-400">Entrega la mayor cantidad de especificaciones básicas para que la redacción inteligente sea súper fiel y profesional.</p>
                  </div>

                  <button
                    type="submit"
                    disabled={isOptimizing}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-md transition-colors text-xs uppercase tracking-wider flex items-center justify-center gap-2"
                  >
                    {isOptimizing ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Analizando y Redactando con Gemini...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Mejorar Ficha de Producto</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Outputs Display Side */}
                <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-5 md:p-6 space-y-6">
                  
                  {optimizerWarning && (
                    <div className="bg-amber-50 border border-amber-200 text-amber-950 p-4 rounded-lg flex items-start gap-2 text-xs">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">Información de Sistema:</span> {optimizerWarning}
                      </div>
                    </div>
                  )}

                  {!optimizedResult ? (
                    <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-center p-8 text-slate-400 space-y-3">
                      <Sparkles className="w-12 h-12 text-slate-300 animate-pulse" />
                      <div className="space-y-1 max-w-sm">
                        <p className="font-bold text-slate-600">Ficha comercial sin procesar</p>
                        <p className="text-xs">Llena los datos requeridos y presiona el botón para generar títulos optimizados, fichas técnicas y descripciones persuasivas.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      
                      {/* Highly polished result title card */}
                      <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3 shadow-xs">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-full uppercase tracking-wider">Título de Marketplace</span>
                          <button 
                            type="button" 
                            onClick={() => handleCopyToClipboard(optimizedResult.title, "title")}
                            className="text-slate-500 hover:text-indigo-600 flex items-center gap-1 text-xs"
                          >
                            {copySuccess["title"] ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copySuccess["title"] ? "Copiado!" : "Copiar"}</span>
                          </button>
                        </div>
                        <p className="text-md font-bold text-slate-900 border-l-4 border-indigo-600 pl-3 leading-relaxed font-mono">
                          {optimizedResult.title}
                        </p>
                        <div className="flex items-center justify-between text-[11px] text-slate-500 bg-slate-50 p-2 rounded">
                          <span>Longitud SEO: {optimizedResult.title.length} / 60</span>
                          <span>Categoría Algorítmica: <strong>{optimizedResult.categoryRecommendation}</strong></span>
                        </div>
                      </div>

                      {/* Selling points list mockup */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest">Puntos Clave de Venta (Highlights para Carro de Compra)</h4>
                        <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-2.5 shadow-xs">
                          {optimizedResult.sellingPoints.map((point, index) => (
                            <div key={index} className="flex items-start gap-2.5 text-xs text-slate-700 leading-normal">
                              <span className="shrink-0 mt-0.5">{point.split(" ")[0]?.match(/\p{Emoji}/gu) ? "" : "✔️"}</span>
                              <span>{point}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Attribute Specifications Table */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest">Ficha Técnica de Atributos Sugeridos</h4>
                        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs">
                          <table className="w-full text-xs text-left">
                            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                              <tr>
                                <th className="px-4 py-2 font-semibold">Atributo Clave</th>
                                <th className="px-4 py-2 font-semibold">Ficha Técnica Recomendada</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 font-mono">
                              {optimizedResult.technicalSpecs.map((spec, index) => (
                                <tr key={index} className="hover:bg-slate-50/50">
                                  <td className="px-4 py-2.5 text-slate-500 font-sans font-medium">{spec.name}</td>
                                  <td className="px-4 py-2.5 text-slate-900 font-semibold">{spec.value}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Extended SEO Description Area */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest">Descripción Comercial Extendida</h4>
                          <button 
                            type="button" 
                            onClick={() => handleCopyToClipboard(optimizedResult.seoDescription, "desc")}
                            className="text-slate-500 hover:text-indigo-600 flex items-center gap-1 text-xs"
                          >
                            {copySuccess["desc"] ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copySuccess["desc"] ? "Copiado!" : "Copiar todo"}</span>
                          </button>
                        </div>
                        <div className="bg-white border border-slate-200 rounded-lg p-4 font-normal text-xs text-slate-700 leading-relaxed whitespace-pre-line shadow-xs">
                          {optimizedResult.seoDescription}
                        </div>
                      </div>

                      {/* Hot Tags / Keywords */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest">Palabras Clave de Búsqueda (Chile SEO Tags)</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {optimizedResult.keywords.map((tag, idx) => (
                            <span key={idx} className="bg-slate-200 text-slate-800 text-[11px] font-semibold px-2.5 py-1 rounded inline-flex items-center gap-1">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>

                    </div>
                  )}

                </div>

              </div>
            </div>
          )}

          {/* TAB 3: CHANNELS MATURITY GRADER */}
          {activeTab === "grader" && (
            <div className="space-y-8 animate-fadeIn">
              <div className="border-b border-slate-200 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                    <Building className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 font-display">Medidor de Madurez en Canales Digitales</h2>
                    <p className="text-sm text-slate-500">Evalúa la preparación operativa de tu importadora o negocio B2C ante la exigencia de los algoritmos de marketplaces chilenos.</p>
                  </div>
                </div>
              </div>

              {gradeScore === null ? (
                <div className="max-w-2xl mx-auto space-y-6 py-4">
                  <div className="flex justify-between items-center text-xs text-slate-500">
                    <span className="font-bold text-indigo-600">Pregunta {gradeStep + 1} de {graderQuestions.length}</span>
                    <span>Progreso: {Math.round(((gradeStep) / graderQuestions.length) * 100)}%</span>
                  </div>
                  
                  {/* Progress bar */}
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
                    <div 
                      className="bg-indigo-600 h-full transition-all duration-300" 
                      style={{ width: `${((gradeStep) / graderQuestions.length) * 100}%` }}
                    ></div>
                  </div>

                  {/* Question Box */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
                    <h3 className="text-lg font-bold text-slate-900 leading-snug">
                      {graderQuestions[gradeStep].question}
                    </h3>

                    <div className="space-y-3">
                      {graderQuestions[gradeStep].options.map((option, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleGraderAnswer(option.points)}
                          className="w-full p-4 bg-white border border-slate-200 text-left rounded-lg hover:border-indigo-500 hover:bg-slate-50 transition-all text-xs font-semibold text-slate-700 flex items-center justify-between group"
                        >
                          <span>{option.text}</span>
                          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                /* Diagnostic Report Result */
                <div className="max-w-3xl mx-auto bg-slate-50 rounded-xl border border-slate-200 overflow-hidden shadow-xs">
                  
                  {/* Diagnostic Header */}
                  <div className="p-6 md:p-8 bg-slate-900 text-white space-y-3 relative">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-600 rounded-full filter blur-3xl opacity-20 translate-x-12 -translate-y-12"></div>
                    <span className="inline-block px-2.5 py-0.5 bg-indigo-800 text-indigo-300 border border-indigo-700 text-[10px] font-bold rounded-full uppercase tracking-wider">
                      Reporte de Diagnóstico WeSeller
                    </span>
                    <h3 className="text-xl md:text-2xl font-bold font-display">Tasa de Aptitud E-commerce: <span className="text-indigo-400">{Math.round((gradeScore / 50) * 100)}%</span></h3>
                    <p className="text-xs text-slate-400">Puntuación de Rendimiento Global: {gradeScore} de 50 puntos acumulados.</p>
                  </div>

                  {/* Recommendations */}
                  <div className="p-6 md:p-8 space-y-6 bg-white">
                    <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Diagnóstico de Recomendaciones Técnicas</h4>

                    <div className="space-y-4">
                      {gradeScore <= 20 && (
                        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-950 rounded-lg space-y-2">
                          <span className="text-xs font-bold uppercase block text-rose-700 flex items-center gap-1">🔴 Madurez Inicial - Alto Riesgo Técnico</span>
                          <p className="text-xs leading-relaxed">
                            Actualmente operas bajo metodologías mayormente manuales y poco adaptadas a las exigencias algorítmicas de las APIs nacionales. El riesgo de cancelación de pedidos, bloqueo de reputación o quiebres constantes es muy alto.
                          </p>
                          <p className="text-xs font-semibold text-rose-800">
                            Recomendación crítica: Automatiza la subida de stock y planifica un integrador de catálogo antes de abarcar nuevos canales.
                          </p>
                        </div>
                      )}

                      {gradeScore > 20 && gradeScore <= 38 && (
                        <div className="p-4 bg-yellow-50 border border-yellow-200 text-yellow-950 rounded-lg space-y-2">
                          <span className="text-xs font-bold uppercase block text-yellow-700 flex items-center gap-1">🟡 Operación Intermedia - Cuello de Botella Operativo</span>
                          <p className="text-xs leading-relaxed">
                            Conoces las bases de la operación digital y tienes presencia multicanal, pero la consistencia técnica de las fichas, el flete y la liquidación neta de IVA te resta rentabilidad líquida semanal. La velocidad del despacho limita significativamente tu insignia de vendedor Platinum.
                          </p>
                          <p className="text-xs font-semibold text-yellow-800">
                            Recomendación clave: Integra fletes rápidos con co-pago prioritario y utiliza herramientas de optimización SEO profesionales en tus listados más vendidos de Mercado Libre.
                          </p>
                        </div>
                      )}

                      {gradeScore > 38 && (
                        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-950 rounded-lg space-y-2">
                          <span className="text-xs font-bold uppercase block text-emerald-700 flex items-center gap-1">🟢 Operación Profesional - Liderazgo Técnico</span>
                          <p className="text-xs leading-relaxed">
                            Demuestras procesos sólidos y un gran sentido de control logístico y estructuración comercial. Estás preparado para competir directamente con las grandes marcas nacionales y centralizar mayor presencia en Falabella Seller Center.
                          </p>
                          <p className="text-xs font-semibold text-emerald-800">
                            Siguiente paso avanzado: Expande a nuevos nichos de importación directa y consolida almacenamiento Fulfillment con WeSeller.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* How WeSeller assists card */}
                    <div className="p-5 bg-indigo-50 border border-indigo-100 rounded-xl space-y-3">
                      <span className="text-xs font-bold text-indigo-900 uppercase block">¿Cómo WeSeller optimiza tu resultado?</span>
                      <p className="text-xs text-indigo-950 leading-relaxed">
                        Somos una agencia full-service especializada en importadores chilenos. Tomamos tu cuenta en base a KPI s de venta de marketplaces, levantamos las fichas SEO con inteligencia artificial, sincronizamos tu software de bodega y monitoreamos en tiempo real para evitar penalizaciones.
                      </p>
                      
                      <div className="flex items-center gap-3 pt-2">
                        <button 
                          onClick={() => {
                            setContactComments(`He realizado el test de madurez digital obteniendo un score de ${gradeScore}/50 (${Math.round((gradeScore/50)*100)}%). Me gustaría agendar una reunión para analizar mi tasa de error logística.`);
                            setActiveTab("contact");
                          }}
                          className="px-4 py-2 bg-indigo-600 text-white font-semibold text-xs rounded-lg hover:bg-indigo-700 transition"
                        >
                          Conectar con Consultor
                        </button>
                        <button 
                          onClick={handleResetGrader}
                          className="px-4 py-2 bg-white text-slate-600 border border-slate-300 font-semibold text-xs rounded-lg hover:border-slate-400 transition"
                        >
                          Repetir Test
                        </button>
                      </div>
                    </div>

                  </div>

                </div>
              )}

            </div>
          )}

          {/* TAB 4: CONTACT & SOLICITATION FORM */}
          {activeTab === "contact" && (
            <div className="space-y-8 animate-fadeIn">
              <div className="border-b border-slate-200 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                    <Send className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 font-display">Solicitar Consultoría y Plan de Aceleración Chile</h2>
                    <p className="text-sm text-slate-500">¿Eres importador o representas una marca con deseos de consolidarse en Mercado Libre y Falabella? Conversemos.</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Info and Address Panel */}
                <div className="lg:col-span-5 space-y-6">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100 pb-2">Información Corporativa</h3>
                  
                  <div className="space-y-4">
                    <p className="text-xs text-slate-600 leading-relaxed">
                      WESELLER es una organización consultora chilena de comercio digital, asociada con los principales operadores físicos e integradores API.
                    </p>

                    <div className="space-y-3.5 pt-2">
                      <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-indigo-600 shrink-0" />
                        <div className="text-xs text-slate-700">
                          <span className="font-bold block text-slate-900">Oficina Principal</span>
                          Santiago, Región Metropolitana, Chile
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Mail className="w-5 h-5 text-indigo-600 shrink-0" />
                        <div className="text-xs text-slate-700">
                          <span className="font-bold block text-slate-900">Correo Electrónico</span>
                          contacto@weseller.cl
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Phone className="w-5 h-5 text-indigo-600 shrink-0" />
                        <div className="text-xs text-slate-700">
                          <span className="font-bold block text-slate-900">Atención Preferente</span>
                          +56 9 9876 5432
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-xs text-slate-600 space-y-2">
                    <span className="font-bold text-slate-900 block uppercase tracking-wide">Planes Generales WeSeller</span>
                    <ul className="space-y-1.5 list-disc pl-4 font-semibold text-[11px] text-slate-700">
                      <li><strong>Plan Launch:</strong> Entrada al primer Marketplace principal.</li>
                      <li><strong>Plan Multicanal:</strong> Integración y mapeo para 3 marketplaces.</li>
                      <li><strong>Plan Full Growth:</strong> Delegación completa del canal, postventa y flete.</li>
                    </ul>
                  </div>
                </div>

                {/* Actual form */}
                <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-6">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-200 pb-2">Formulario de Contacto</h3>
                  
                  {contactSubmitted && (
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 p-4 rounded-lg flex items-start gap-2.5 text-xs animate-shake">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">¡Solicitud Procesada Exitosamente!</span>
                        <p className="mt-0.5 leading-relaxed text-slate-700">Hemos recibido tu información comercial de forma correcta. Un consultor senior de WeSeller Chile te enviará un diagnóstico técnico pre-configurado en las próximas 2 horas hábiles a tu correo.</p>
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide block">Persona de Contacto</label>
                        <input 
                          type="text"
                          required
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="Tu primer nombre y apellido"
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide block">Email Corporativo</label>
                        <input 
                          type="email"
                          required
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="nombre@empresa.cl"
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide block">WhatsApp de Contacto</label>
                        <input 
                          type="text"
                          value={contactPhone}
                          onChange={(e) => setContactPhone(e.target.value)}
                          placeholder="+56 9 XXXX XXXX"
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none font-medium"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide block">Nombre de tu Empresa / Marca</label>
                        <input 
                          type="text"
                          value={contactCompany}
                          onChange={(e) => setContactCompany(e.target.value)}
                          placeholder="Ej. Importadora SpA"
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none font-medium"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide block">Comentarios / Desafíos de E-commerce</label>
                      <textarea 
                        rows={4}
                        value={contactComments}
                        onChange={(e) => setContactComments(e.target.value)}
                        placeholder="Coméntanos cuántos productos importas, qué marketplaces te interesan o qué integrador de stock usas..."
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-sm font-display text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <span>Solicitar Diagnóstico Comercial</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </form>

                </div>

              </div>
            </div>
          )}

        </section>

        {/* PERSISTED LEAD WORKSPACE LOGS */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 font-display">Tus Solicitudes & Canal de Contacto (Historial Local)</h3>
              <p className="text-xs text-slate-500">Historial persistido localmente de solicitudes registradas para WeSeller.</p>
            </div>
            <span className="text-[10px] bg-slate-100 text-slate-600 font-semibold px-2 py-1 rounded inline-flex items-center gap-1">
              💾 Almacenamiento Local Activo
            </span>
          </div>

          <div className="overflow-x-auto">
            {leadLogs.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No posees solicitudes en curso. Realiza una cotización o completa el formulario de arriba.</p>
            ) : (
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-2 font-bold uppercase tracking-wider text-[10px]">Identificador</th>
                    <th className="px-4 py-2 font-bold uppercase tracking-wider text-[10px]">Fecha / Hora</th>
                    <th className="px-4 py-2 font-bold uppercase tracking-wider text-[10px]">Nombre Cliente</th>
                    <th className="px-4 py-2 font-bold uppercase tracking-wider text-[10px]">Empresa</th>
                    <th className="px-4 py-2 font-bold uppercase tracking-wider text-[10px]">Asunto / Mensaje</th>
                    <th className="px-4 py-2 font-bold uppercase tracking-wider text-[10px]">Estado Atendida</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {leadLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 text-slate-900 font-bold text-indigo-600">{log.id}</td>
                      <td className="px-4 py-3 text-slate-500">{log.timestamp}</td>
                      <td className="px-4 py-3 text-slate-900 font-semibold font-sans">{log.name}</td>
                      <td className="px-4 py-3 text-slate-600 font-sans">{log.companyName}</td>
                      <td className="px-4 py-3 text-slate-500 font-sans max-w-xs truncate" title={log.comments}>{log.comments}</td>
                      <td className="px-4 py-3 font-sans">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          log.status === "Contactado" 
                            ? "bg-green-100 text-green-800" 
                            : "bg-blue-100 text-indigo-800"
                        }`}>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* BOTTOM METRICS BADGES ROW */}
        <section className="bg-slate-900 text-slate-300 rounded-2xl border border-slate-800 p-8 flex flex-col md:flex-row items-center justify-between gap-12 shrink-0">
          <div className="flex flex-col gap-2">
            <span className="text-indigo-400 text-xs uppercase tracking-wider font-bold">Confían en nuestros servicios</span>
            <div className="flex flex-wrap gap-x-8 gap-y-4 font-bold text-[15px] text-white tracking-widest opacity-60">
              <span className="hover:opacity-100 transition duration-200">FALABELLA.COM</span>
              <span className="hover:opacity-100 transition duration-200">MERCADOLIBRE</span>
              <span className="hover:opacity-100 transition duration-200 font-sans uppercase">RIPLEY CHILE</span>
              <span className="hover:opacity-100 transition duration-200">PARIS.CL</span>
            </div>
          </div>
          <div className="flex gap-8 lg:gap-14">
            <div className="text-center sm:text-left">
              <p id="stat-count-companies" className="text-indigo-400 text-3xl font-extrabold font-display">+500</p>
              <p className="text-slate-400 text-[10px] uppercase font-bold tracking-widest mt-1">Empresas Consultadas</p>
            </div>
            <div className="text-center sm:text-left">
              <p id="stat-count-revenue" className="text-indigo-400 text-3xl font-extrabold font-display">$12B</p>
              <p className="text-slate-400 text-[10px] uppercase font-bold tracking-widest mt-1">Transados en CLP</p>
            </div>
            <div className="text-center sm:text-left">
              <p id="stat-count-channels" className="text-indigo-400 text-3xl font-extrabold font-display">12</p>
              <p className="text-slate-400 text-[10px] uppercase font-bold tracking-widest mt-1 font-sans">Canales de Integración</p>
            </div>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="footer bg-white border-t border-slate-200 py-6 px-6 text-center text-xs text-slate-400 shrink-0">
        <div>
          © 2026 WeSeller Chile. Todos los derechos reservados. Desarrollado exclusivamente para diagnósticos de consultoría en plataformas de alta demanda.
        </div>
      </footer>
    </div>
  );
}
