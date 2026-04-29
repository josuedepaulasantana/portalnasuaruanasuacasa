
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import ReactDOM from 'react-dom';
import { ConfirmationModal } from './src/components/ConfirmationModal';
import { User, Business, AuditLog, AuditAction, SearchState } from './types';
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { io, Socket } from "socket.io-client";
import { 
  BookOpen,
  Search, 
  Briefcase, 
  ClipboardList, 
  LogOut, 
  Zap, 
  MessageSquare, 
  MapPin, 
  Phone, 
  CheckCircle2, 
  Save,
  TrendingUp,
  Package,
  ShoppingCart,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Sparkles,
  Navigation,
  FileText,
  Activity,
  BarChart3,
  Flame,
  Snowflake,
  Thermometer,
  ShieldAlert,
  Lightbulb,
  Instagram,
  Facebook,
  Globe,
  Map as MapIcon,
  Radar,
  Target,
  LogIn,
  UserPlus,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Users,
  Award,
  TrendingDown,
  AlertCircle,
  Calendar,
  Calculator,
  Trash2,
  Mail,
  CheckSquare,
  MoreVertical,
  DollarSign,
  Percent,
  XCircle,
  LayoutDashboard,
  CalendarCheck,
  Send,
  User as UserIcon,
  Trophy,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Mensagens inspiradoras diárias
const DAILY_MESSAGES = [
  "Acredite, hoje é uma nova chance para recomeçar e realizar seus sonhos. Cada pequeno avanço é progresso, então mantenha o foco e siga com determinação.",
  "O sucesso é a soma de pequenos esforços repetidos dia após dia. Que hoje seja um dia de grandes conquistas para você!",
  "Sua determinação é o que molda o seu futuro. Comece o dia com energia positiva e veja as oportunidades se abrirem.",
  "Não espere por oportunidades, crie-as. Hoje é o dia perfeito para dar o próximo passo rumo aos seus objetivos.",
  "A persistência é o caminho do êxito. Mantenha a cabeça erguida e o coração focado no que realmente importa.",
  "Grandes coisas nunca vêm de zonas de conforto. Desafie-se hoje e colha os frutos amanhã.",
  "Cada novo amanhecer traz consigo infinitas possibilidades. Aproveite cada minuto deste dia com sabedoria.",
  "O único lugar onde o sucesso vem antes do trabalho é no dicionário. Vamos pra cima!",
  "Sua única limitação é aquela que você impõe em sua própria mente. Pense grande hoje!",
  "O segredo de progredir é começar. Você já começou, agora é hora de acelerar!"
];

const GreetingPopup: React.FC<{ onClose: () => void, user: User | null }> = ({ onClose, user }) => {
  const now = new Date();
  const hour = now.getHours();
  let greeting = "Bom dia";
  if (hour >= 12 && hour < 18) greeting = "Boa tarde";
  else if (hour >= 18 || hour < 5) greeting = "Boa noite";

  // Seleciona a mensagem baseada no dia do mês para garantir variedade e não repetição consecutiva
  const messageIndex = now.getDate() % DAILY_MESSAGES.length;
  const message = DAILY_MESSAGES[messageIndex];

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-brand-dark/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-white rounded-[2.5rem] p-8 shadow-[0_20px_50px_rgba(0,0,0,0.3)] border-2 border-brand-yellow relative animate-float">
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-16 h-16 bg-brand-yellow rounded-2xl flex items-center justify-center text-brand-dark shadow-lg">
          <Sparkles size={32} />
        </div>
        
        <div className="mt-6 text-center">
          <h3 className="text-2xl font-black text-brand-blue tracking-tighter mb-4">
            {greeting}, {user?.name || 'Parceiro'}!
          </h3>
          <p className="text-gray-600 font-medium leading-relaxed mb-8">
            {message}
          </p>
          
          <button 
            onClick={onClose}
            className="w-full h-14 bg-brand-blue text-white rounded-xl font-black uppercase text-xs border-2 border-brand-yellow shadow-[0_4px_0_0_#EAB308] hover:bg-brand-yellow hover:border-brand-blue hover:text-brand-dark active:translate-y-[2px] active:shadow-none transition-all flex items-center justify-center gap-2"
          >
            Vamos Começar <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

// Imagens de fundo para o painel de login (rotação a cada 10 min)
const BACKGROUND_IMAGES = [
  "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&q=80&w=2000",
  "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=2000",
  "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=2000",
  "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&q=80&w=2000",
  "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&q=80&w=2000"
];

// Catálogo da FCW Distribuidora para lógica de recomendação
const FCW_CATALOG = {
  escritorio: ["Papel Sulfite A4", "Canetas Premium", "Organizadores de Mesa", "Cartuchos de Tinta", "Pastas Suspensas"],
  limpeza: ["Desinfetante Hospitalar", "Detergente Neutro", "Papel Toalha Interfolha", "Sacos de Lixo Reforçados", "MOP Limpeza Prática"],
  copa: ["Café em Grãos/Moído", "Copos Descartáveis", "Açúcar/Adoçante", "Mexedores de Café", "Guardanapos"],
  embalagens: ["Fita Adesiva Larga", "Filme Stretch", "Caixas de Papelão", "Plástico Bolha", "Envelopes de Segurança"]
};

const getOfferSuggestions = (niche: string) => {
  const n = niche.toLowerCase();
  
  // Escritórios e Profissionais Liberais
  if (n.includes('escritório') || n.includes('advogado') || n.includes('contabil') || n.includes('consultorio') || n.includes('arquitet')) {
    return {
      products: [...FCW_CATALOG.escritorio, ...FCW_CATALOG.copa],
      hook: "Foque na produtividade e no conforto da equipe com nossa linha completa de papelaria e suprimentos para copa.",
      bestTime: "09:00 - 11:30 (Antes do pico de reuniões)",
      objections: [
        { q: "Já temos fornecedor fixo", a: "Ofereça uma auditoria de custos gratuita comparando os últimos 3 meses." },
        { q: "Compramos tudo no mercado", a: "Destaque a economia de tempo com entrega faturada e produtos profissionais." }
      ]
    };
  }
  
  // Alimentação e Gastronomia
  if (n.includes('restaurante') || n.includes('padaria') || n.includes('lanchonete') || n.includes('comida') || n.includes('pizzaria') || n.includes('café')) {
    return {
      products: [...FCW_CATALOG.limpeza, ...FCW_CATALOG.copa, ...FCW_CATALOG.embalagens],
      hook: "Destaque nossa linha de descartáveis de alta performance e produtos de limpeza que garantem a higiene impecável exigida pelo setor.",
      bestTime: "14:30 - 16:30 (Pós-almoço e pré-jantar)",
      objections: [
        { q: "O preço do descartável está alto", a: "Mostre o rendimento superior dos nossos produtos que reduzem o desperdício." },
        { q: "Preciso pra hoje", a: "Enfatize nossa logística ágil em Curitiba e região para pedidos de emergência." }
      ]
    };
  }
  
  // Varejo e Lojas
  if (n.includes('loja') || n.includes('comercio') || n.includes('venda') || n.includes('shopping') || n.includes('boutique')) {
    return {
      products: [...FCW_CATALOG.embalagens, ...FCW_CATALOG.limpeza, ...FCW_CATALOG.escritorio],
      hook: "Apresente nossas soluções de embalagens para envio e materiais para manter o PDV organizado e limpo.",
      bestTime: "10:00 - 11:45 (Abertura e organização do estoque)",
      objections: [
        { q: "Compro pouco volume", a: "Explique que atendemos desde pequenos comércios com kits fracionados." },
        { q: "Não conheço a marca", a: "Cite que a FCW atua desde 2009 com sede própria em Curitiba." }
      ]
    };
  }
  
  // Educação
  if (n.includes('escola') || n.includes('curso') || n.includes('educa') || n.includes('faculdade') || n.includes('creche')) {
    return {
      products: [...FCW_CATALOG.escritorio, ...FCW_CATALOG.limpeza, ...FCW_CATALOG.copa],
      hook: "Enfatize o custo-benefício em grandes volumes de papelaria e materiais de higiene para ambientes escolares.",
      bestTime: "13:30 - 15:00 (Início do turno da tarde)",
      objections: [
        { q: "Temos contrato de licitação", a: "Verifique se há itens fora do contrato ou necessidades urgentes de reposição." },
        { q: "Diretoria que decide", a: "Peça o e-mail do financeiro para enviar nossa tabela de atacado." }
      ]
    };
  }

  // Saúde e Estética
  if (n.includes('clínica') || n.includes('hospital') || n.includes('dentista') || n.includes('estética') || n.includes('salão')) {
    return {
      products: [...FCW_CATALOG.limpeza, ...FCW_CATALOG.copa, ...FCW_CATALOG.escritorio],
      hook: "Foque na assepsia e no atendimento premium ao paciente com nossos descartáveis e produtos de limpeza hospitalar.",
      bestTime: "08:30 - 10:00 (Início das atividades clínicas)",
      objections: [
        { q: "Uso produtos específicos", a: "Temos linha profissional com laudo técnico para vigilância sanitária." },
        { q: "O preço é o que importa", a: "Mostre que a diluição dos nossos produtos profissionais sai mais barato que o mercado." }
      ]
    };
  }

  // Indústria e Oficinas
  if (n.includes('indústria') || n.includes('fábrica') || n.includes('oficina') || n.includes('mecânica') || n.includes('metal')) {
    return {
      products: [...FCW_CATALOG.limpeza, ...FCW_CATALOG.embalagens, ...FCW_CATALOG.copa],
      hook: "Destaque nossos produtos de limpeza pesada e embalagens industriais para proteção de peças e envios.",
      bestTime: "07:30 - 09:00 (Início do turno produtivo)",
      objections: [
        { q: "Já temos contrato global", a: "Ofereça ser o fornecedor de 'spot' para itens de urgência e copa." },
        { q: "A limpeza aqui é pesada", a: "Apresente nossos desengraxantes e sacos de lixo de alta micragem." }
      ]
    };
  }

  // Academias e Bem-estar
  if (n.includes('academia') || n.includes('crossfit') || n.includes('studio') || n.includes('esporte')) {
    return {
      products: [...FCW_CATALOG.limpeza, ...FCW_CATALOG.copa, ...FCW_CATALOG.escritorio],
      hook: "Enfatize a higiene dos equipamentos e o conforto dos alunos com papel toalha e dispensers profissionais.",
      bestTime: "10:00 - 11:30 ou 14:00 - 16:00 (Entre horários de pico)",
      objections: [
        { q: "Gasto muito papel", a: "Ofereça nossos dispensers com trava que reduzem o consumo em até 30%." },
        { q: "O cheiro do produto é forte", a: "Temos linha de limpeza com fragrâncias suaves e neutralizadores de odor." }
      ]
    };
  }

  return {
    products: ["Kit Suprimentos Corporativos", "Papel Sulfite", "Produtos de Limpeza Essenciais", "Sacos de Lixo"],
    hook: "Apresente a FCW como a parceira completa que simplifica as compras da empresa em um só lugar.",
    bestTime: "09:30 - 11:30 (Horário de maior receptividade comercial)",
    objections: [
      { q: "Não estamos precisando", a: "Ofereça o envio do catálogo para futuras cotações sem compromisso." },
      { q: "O frete é caro?", a: "Informe sobre as condições de frete grátis para Curitiba e Região Metropolitana." }
    ]
  };
};

// Função para obter localização real
const getPosition = (): Promise<GeolocationPosition> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocalização não suportada"));
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000 });
  });
};

const formatAddressWithRedCep = (address: string) => {
  if (!address) return '';
  let processedAddress = address;
  if (!/CEP/i.test(processedAddress)) {
     processedAddress = processedAddress.replace(/(\b\d{5}-?\d{3}\b)/g, 'CEP $1');
  }
  const parts = processedAddress.split(/(CEP)/gi);
  return (
    <>
      {parts.map((part, index) => 
        /^CEP$/i.test(part) ? (
          <span key={index} className="text-red-500 font-black">{part}</span>
        ) : (
          part
        )
      )}
    </>
  );
};

const formatAddressWithRedCepHtml = (address: string) => {
  if (!address) return '';
  let processedAddress = address;
  if (!/CEP/i.test(processedAddress)) {
     processedAddress = processedAddress.replace(/(\b\d{5}-?\d{3}\b)/g, 'CEP $1');
  }
  return processedAddress.replace(/(CEP)/gi, '<span style="color: red; font-weight: 900;">$1</span>');
};

// Helper for exponential backoff retry
const withRetry = async <T extends unknown>(fn: () => Promise<T>, maxRetries = 5, initialDelay = 2000): Promise<T> => {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      const isQuotaError = error?.message?.includes('429') || 
                          error?.message?.toLowerCase().includes('quota') ||
                          error?.message?.toLowerCase().includes('rate limit');
      
      if (isQuotaError && i < maxRetries - 1) {
        const delay = initialDelay * Math.pow(2, i);
        console.warn(`API Quota exceeded. Retrying in ${delay}ms... (Attempt ${i + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
};

// Busca Real com Google Maps e IA
const realSearch = async (niche: string, count: number, radius: number, searchType: 'B2B' | 'Liberal', excludeLeads: {name: string, phone: string}[] = []): Promise<Business[]> => {
  return withRetry(async () => {
    try {
      let latitude = -25.4290; // Default Curitiba
      let longitude = -49.2671;

      try {
        const pos = await getPosition();
        latitude = pos.coords.latitude;
        longitude = pos.coords.longitude;
      } catch (e) {
        console.warn("Usando localização padrão (Curitiba) devido a erro de GPS:", e);
      }

      const typeDescription = searchType === 'B2B' 
        ? 'empresas B2B (foco em indústrias, distribuidoras, serviços corporativos)' 
        : 'profissionais liberais (foco em médicos, advogados, contadores, arquitetos, consultores)';

      let allResults: any[] = [];
      let currentExclude = [...excludeLeads];
      let attempts = 0;
      const maxAttempts = Math.ceil(count / 20) + 3; // Allow enough attempts to reach the count

      while (allResults.length < count && attempts < maxAttempts) {
        const remaining = count - allResults.length;
        const fetchCount = Math.min(remaining, 50); // Fetch up to 50 at a time to avoid token limits/truncation

        const excludeText = currentExclude.length > 0 ? `\n      4. NÃO inclua as seguintes empresas (já as possuo): ${currentExclude.slice(-100).map(l => l.name).join(', ')}.` : '';

        // Add a small delay between calls to avoid hitting rate limits too fast
        if (attempts > 0) {
          await new Promise(resolve => setTimeout(resolve, 1500));
        }

        // Passo Único: Buscar dados reais via Google Maps Grounding e formatar como JSON
        const searchResponse = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: `Encontre ${fetchCount} resultados REAIS que sejam EXATAMENTE do nicho "${niche}" em um raio de ${radius}km da minha localização.
          
          IMPORTANTE:
          1. Você DEVE retornar exatamente ${fetchCount} itens diferentes.
          2. Se o nicho for "Pet Shop", busque APENAS Pet Shops, Clínicas Veterinárias ou lojas de animais. NÃO inclua advogados, contadores ou outros profissionais que não sejam do nicho solicitado.
          3. A busca deve respeitar o tipo: ${typeDescription}.
          4. A distância de cada resultado DEVE ser estritamente menor ou igual a ${radius}km.${excludeText}
          5. Verifique e retorne APENAS empresas com CNPJ ATIVO. NÃO inclua empresas baixadas, inativas ou encerradas.
          
          FORMATO DE SAÍDA OBRIGATÓRIO:
          Retorne APENAS um array JSON válido. Não inclua marcações markdown (\`\`\`json), não inclua texto antes ou depois.
          O JSON deve seguir esta estrutura exata para cada objeto:
          [
            {
              "name": "Nome da Empresa",
              "address": "Endereço Completo",
              "phone": "Telefone",
              "distance": "Distância em km (ex: 2.5 km)",
              "category": "Categoria real do estabelecimento (ex: Clínica Veterinária, Advocacia)",
              "instagram": "Link do Instagram se houver",
              "facebook": "Link do Facebook se houver",
              "gmb": "Link do Google Meu Negócio se houver"
            }
          ]`,
          config: {
            tools: [{ googleMaps: {} }],
            toolConfig: {
              retrievalConfig: {
                latLng: { latitude, longitude }
              }
            }
          },
        });

        // Limpar e fazer o parse do JSON retornado
        const cleanJson = searchResponse.text.replace(/```json/gi, '').replace(/```/g, '').trim();
        let results = [];
        try {
          const parsed = JSON.parse(cleanJson);
          if (Array.isArray(parsed)) {
            results = parsed;
          } else if (parsed && typeof parsed === 'object') {
            const key = Object.keys(parsed)[0];
            if (Array.isArray(parsed[key])) {
              results = parsed[key];
            } else {
              results = [parsed];
            }
          }
        } catch (parseError) {
          console.error("Erro ao fazer parse do JSON na tentativa", attempts, ":", parseError);
        }

        if (results.length === 0) {
          // If no results returned, maybe we exhausted the area or hit a limit.
          // We will break to avoid infinite loops if it consistently returns 0.
          if (attempts > 1) break; 
        }

        // Filter out duplicates from this batch
        const newUniqueResults = results.filter((r: any) => {
          if (!r || !r.name) return false;
          
          const normName = (s?: string) => {
            if (!s) return '';
            return s.toLowerCase().trim()
              .replace(/\s+(ltda|me|epp|sa|s\.a\.|s\.a|inc|corp|grupo|cia|cia\.|companhia|industria|comercio|servicos|consultoria|gestao|participacoes|holding)\.?$/i, '')
              .replace(/\s+/g, ' ');
          };
          const normPhone = (s?: string) => s ? s.replace(/\D/g, '') : '';
          
          const rName = normName(r.name);
          const rPhone = normPhone(r.phone);
          
          const isDuplicate = currentExclude.some(ex => {
            const exName = normName(ex.name);
            const exPhone = normPhone(ex.phone);
            
            if (rName && exName && rName === exName) return true;
            if (rPhone && exPhone && rPhone === exPhone && rPhone.length > 8) return true;
            return false;
          });
          
          return !isDuplicate;
        });
        
        allResults = [...allResults, ...newUniqueResults];
        currentExclude = [...currentExclude, ...newUniqueResults.map((r: any) => ({ name: r.name, phone: r.phone || '' }))];
        attempts++;
      }

      if (allResults.length === 0) {
        throw new Error("Nenhum resultado encontrado.");
      }

      // Ensure unique IDs and add sales script
      return allResults.slice(0, count).map((item: any) => ({
        ...item,
        id: `lead-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: item.name || 'Empresa Desconhecida',
        address: item.address || 'Endereço não informado',
        phone: item.phone || 'Sem telefone',
        whatsapp: item.phone || '',
        category: item.category || niche,
        segment: searchType,
        notes: '',
        distance: item.distance || 'N/A',
        score: 'MORNO',
        instagram: item.instagram || '',
        facebook: item.facebook || '',
        gmb: item.gmb || '',
        imageUrl: `https://picsum.photos/400/300?random=${Math.random()}`,
        salesScript: getOfferSuggestions(item.category || niche).hook
      }));
    } catch (error) {
      console.error("Erro na busca real:", error);
      throw error; // Re-throw to trigger retry or fallback
    }
  }, 3, 2000).catch(async (error) => {
    console.error("Todas as tentativas de busca real falharam, usando mock:", error);
    // Fallback para mock se a API falhar após retentativas
    await new Promise(r => setTimeout(r, 1000));
    return Array.from({ length: count }).map((_, i) => ({
      id: `biz-${Date.now()}-${i}`,
      name: `${niche.toUpperCase()} ${['Real', 'Local', 'Serviços', 'Expert'][i % 4]}`,
      address: `Localização Simulada (Erro de API)`,
      phone: `(41) 9${Math.floor(Math.random() * 90000000 + 10000000)}`,
      whatsapp: `55419${Math.floor(Math.random() * 90000000 + 10000000)}`,
      category: niche,
      segment: 'Fallback',
      notes: '',
      distance: `${(Math.random() * radius).toFixed(1)} km`,
      score: (['QUENTE', 'MORNO', 'FRIO'][Math.floor(Math.random() * 3)]) as 'QUENTE' | 'MORNO' | 'FRIO',
      imageUrl: `https://picsum.photos/400/300?random=${i}`,
      salesScript: getOfferSuggestions(niche).hook
    }));
  });
};

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [city, setCity] = useState<string | null>(null);
  const [temperature, setTemperature] = useState<number | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(true);
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loginForm, setLoginForm] = useState({ user: '', pass: '' });
  const [registerForm, setRegisterForm] = useState({ name: '', user: '', email: '', pass: '' });
  const [resetEmail, setResetEmail] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [activeTab, setActiveTab] = useState<'home' | 'leads' | 'logs' | 'competitors' | 'dashboard' | 'guide' | 'pricing' | 'reports'>('home');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{role: 'user' | 'ai', text: string}[]>([
    {role: 'ai', text: 'Olá! Sou o Assistente IA da FCW Leads. Como posso ajudar você a vender mais hoje?'}
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [confirmationModal, setConfirmationModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({ isOpen: false, title: '', message: '', onConfirm: () => {} });

  // Team Chat & Presence
  const [teamMessages, setTeamMessages] = useState<{ senderId: string, senderName: string, text: string, timestamp: string }[]>([]);
  const [teamChatInput, setTeamChatInput] = useState('');
  const [onlineUsers, setOnlineUsers] = useState<{ userId: string, name: string, socketId: string }[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [bgIndex, setBgIndex] = useState(0);
  const [showGreeting, setShowGreeting] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const teamChatEndRef = useRef<HTMLDivElement>(null);
  const [geminiStatus, setGeminiStatus] = useState<{ status: 'IDLE' | 'BUSY' | 'COOLDOWN', user: string, remainingCooldown: number }>({ status: 'IDLE', user: '', remainingCooldown: 0 });

  useEffect(() => {
    if (isLoggedIn) {
      const fetchStatus = async () => {
        try {
          const res = await fetch('/api/gemini-status');
          if (res.ok) {
            const data = await res.json();
            setGeminiStatus(data);
          }
        } catch (e) {
          console.error("Erro ao buscar status do Gemini:", e);
        }
      };

      fetchStatus();
      const interval = setInterval(fetchStatus, 5000);
      return () => clearInterval(interval);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    if (isLoggedIn && user) {
      // Fetch all users to show status
      fetch('/api/users')
        .then(res => res.json())
        .then(data => setAllUsers(data))
        .catch(err => console.error("Erro ao buscar usuários:", err));

      // Connect to Socket.io
      const socket = io();
      socketRef.current = socket;

      socket.on("connect", () => {
        console.log("[SOCKET] Conectado ao servidor");
        socket.emit("user:join", { userId: user.id, name: user.name });
      });

      socket.on("users:online", (users: { userId: string, name: string, socketId: string }[]) => {
        setOnlineUsers(users);
      });

      socket.on("chat:message", (message: { senderId: string, senderName: string, text: string, timestamp: string }) => {
        setTeamMessages(prev => [...prev, message]);
      });

      return () => {
        socket.disconnect();
      };
    }
  }, [isLoggedIn, user]);

  useEffect(() => {
    if (!isLoggedIn) {
      const interval = setInterval(() => {
        setBgIndex((prev) => (prev + 1) % BACKGROUND_IMAGES.length);
      }, 600000); // 10 minutos
      return () => clearInterval(interval);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isTyping]);

  useEffect(() => {
    teamChatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [teamMessages]);

  const handleSendTeamMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamChatInput.trim() || !socketRef.current || !user) return;

    const message = {
      senderId: user.id,
      senderName: user.name,
      text: teamChatInput.trim(),
      timestamp: new Date().toISOString()
    };

    socketRef.current.emit("chat:message", message);
    setTeamChatInput('');
  };
  const [openAccordion, setOpenAccordion] = useState<'with' | 'without' | null>('with');
  const [leadViewMode, setLeadViewMode] = useState<'list' | 'kanban' | 'calendar'>('kanban');
  const [activeKanbanStatus, setActiveKanbanStatus] = useState<'Novos' | 'Em Negociação' | 'Agendado' | 'Fechado'>('Novos');
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [notifications, setNotifications] = useState<{id: string, message: string, lead: Business}[]>([]);
  const [showUserModal, setShowUserModal] = useState(false);
  const [isCreatingUser, setIsCreatingUser] = useState(false);
  const [newUserForm, setNewUserForm] = useState({ name: '', user: '', email: '', pass: '', role: 'Vendedor' });
  const [showPassword, setShowPassword] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedLeadForAgenda, setSelectedLeadForAgenda] = useState<Business | null>(null);
  const [agendaDate, setAgendaDate] = useState('');
  const [agendaTime, setAgendaTime] = useState('');
  const [agendaNote, setAgendaNote] = useState('');
  
  // Calculator State
  const [calcValues, setCalcValues] = useState({
    ticket: 0,
    leads: 0,
    conversion: 0,
    commission: 0
  });

  const [showAbsencePanel, setShowAbsencePanel] = useState(false);
  const [absenceDetails, setAbsenceDetails] = useState({ date: new Date().toISOString().split('T')[0], time: new Date().toTimeString().slice(0,5), reason: 'Vendas', description: '' });

  const handleSaveAbsence = () => {
    if (!absenceDetails.reason) {
      alert('Por favor, selecione um motivo.');
      return;
    }
    const logMessage = `Registrou ausência: ${absenceDetails.reason} em ${absenceDetails.date} às ${absenceDetails.time}. Motivo: ${absenceDetails.description || 'N/A'}`;
    addLog('ABSENCE', logMessage);
    setShowAbsencePanel(false);
    alert('Ausência registrada com sucesso!');
  };

  const calculateROI = () => {
    const sales = Math.floor(calcValues.leads * (calcValues.conversion / 100));
    const revenue = sales * calcValues.ticket;
    const comm = revenue * (calcValues.commission / 100);
    return { sales, revenue, comm };
  };

  const handleScheduleFollowUp = (lead: Business) => {
    if (!agendaDate || !agendaTime) {
      alert('Selecione data e hora para o agendamento.');
      return;
    }
    
    const scheduledAt = `${agendaDate}T${agendaTime}`;
    const scheduledTime = new Date(scheduledAt);
    const now = new Date();
    
    if (scheduledTime < now) {
      alert('A data deve ser futura.');
      return;
    }

    const updatedLead: Business = { 
      ...lead, 
      scheduledAt,
      scheduledNote: agendaNote,
      status: 'Agendado'
    };
    
    // Update history locally and on server
    setHistory(prev => prev.map(b => b.id === updatedLead.id ? updatedLead : b));
    if (searchState.selectedBusiness?.id === updatedLead.id) {
      setSearchState(s => ({ ...s, selectedBusiness: updatedLead }));
    }
    saveLead(updatedLead);

    setSelectedLeadForAgenda(null);
    setAgendaDate('');
    setAgendaTime('');
    setAgendaNote('');
    
    alert(`Agendamento confirmado para ${lead.name}! Um alerta será enviado para ${user?.email}.`);
    // Simulate email/alert
    console.log(`Email enviado para ${user?.email}: Lembrete de contato com ${lead.name} em ${scheduledAt}`);
    addLog('SCHEDULE', `Agendou contato com ${lead.name} para ${scheduledAt}`);
  };

  const handleUnschedule = async (lead: Business) => {
    setConfirmationModal({
      isOpen: true,
      title: 'Desmarcar Agendamento',
      message: `Deseja desmarcar o agendamento de ${lead.name}?`,
      onConfirm: async () => {
        setConfirmationModal(prev => ({ ...prev, isOpen: false }));
        const updatedLead: Business = { 
          ...lead, 
          scheduledAt: undefined, 
          scheduledNote: undefined,
          status: lead.notes ? 'Em Negociação' : 'Novos'
        };
        
        setHistory(prev => prev.map(b => b.id === updatedLead.id ? updatedLead : b));
        if (searchState.selectedBusiness?.id === updatedLead.id) {
          setSearchState(s => ({ ...s, selectedBusiness: updatedLead }));
        }
        saveLead(updatedLead);
        addLog('UNSCHEDULE', `Desmarcou agendamento de ${lead.name}`);
      }
    });
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreatingUser(true);
    setAuthError('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newUserForm.name,
          username: newUserForm.user,
          email: newUserForm.email,
          password: newUserForm.pass,
          role: newUserForm.role
        })
      });

      if (res.ok) {
        setSuccessMessage('Usuário cadastrado com sucesso!');
        setShowUserModal(false);
        setNewUserForm({ name: '', user: '', email: '', pass: '', role: 'Vendedor' });
        setTimeout(() => setSuccessMessage(''), 3000);
        addLog('LOGIN', `Criou novo usuário: ${newUserForm.user} (${newUserForm.role})`);
        fetchUsers();
      } else {
        const contentType = res.headers.get('content-type');
        if (res.status === 409) {
          const data = await res.json();
          setAuthError(data.error || 'Este nome de usuário ou e-mail já está em uso.');
        } else if (contentType && contentType.indexOf('application/json') !== -1) {
          const data = await res.json();
          setAuthError(data.error || 'Ocorreu um erro ao criar o usuário.');
        } else {
          const textError = await res.text();
          console.error("Server returned non-JSON error:", textError);
          setAuthError('Ocorreu um erro inesperado no servidor.');
        }
      }
    } catch (error) {
      console.error("Erro ao criar usuário:", error);
      setAuthError('Erro de conexão. Verifique sua rede e tente novamente.');
    } finally {
      setIsCreatingUser(false);
    }
  };

  const [niche, setNiche] = useState('');
  const [searchType, setSearchType] = useState<'B2B' | 'Liberal'>('B2B');
  const [leadCount, setLeadCount] = useState('5');
  const [radius, setRadius] = useState(100);
  const [searchState, setSearchState] = useState<SearchState>({ results: [], loading: false, selectedBusiness: null });
  const [tempFilter, setTempFilter] = useState<'TODOS' | 'QUENTE' | 'MORNO' | 'FRIO'>('TODOS');
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);
  const [myLeadsSearch, setMyLeadsSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(10);

  const [history, setHistory] = useState<Business[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);

  const fetchUsers = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch('/api/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (error) {
      console.error("Erro ao buscar usuários:", error);
    }
  }, [user]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [leadsRes, logsRes] = await Promise.all([
          fetch('/api/leads'),
          fetch('/api/logs')
        ]);
        if (leadsRes.ok) setHistory(await leadsRes.json());
        if (logsRes.ok) setLogs(await logsRes.json());
        fetchUsers();
      } catch (error) {
        if (error instanceof Error && error.message.includes('Failed to fetch')) {
          console.warn("Servidor ainda não está pronto ou indisponível. Tentando novamente em breve...");
        } else {
          console.error("Erro ao carregar dados do banco:", error);
        }
      }
    };
    fetchData();
  }, [fetchUsers]);

  const saveLead = async (lead: Business) => {
    try {
      console.log("Saving lead for user:", user?.name, "Lead:", lead);
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lead)
      });
      
      if (!res.ok) {
        const data = await res.json();
        console.error("Error response from /api/leads for user:", user?.name, "Error:", data);
        if (res.status === 409) {
          alert(data.error);
          return false;
        }
        throw new Error(`Falha ao salvar lead: ${res.statusText}`);
      }
      return true;
    } catch (error) {
      console.error("Erro ao salvar lead para usuário:", user?.name, "Erro:", error);
      return false;
    }
  };

  const saveLog = async (log: AuditLog) => {
    try {
      await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(log)
      });
    } catch (error) {
      console.error("Erro ao salvar log:", error);
    }
  };

  const addLog = useCallback((action: AuditAction, details: string) => {
    if (!user || user.role === 'SuperAdmin') return;
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      userId: user.id,
      userName: user.name,
      action,
      details
    };
    setLogs(prev => [newLog, ...prev]);
    saveLog(newLog);
  }, [user]);

  // API Status Polling
  const [apiStatus, setApiStatus] = useState<{ status: 'IDLE' | 'BUSY' | 'COOLDOWN', user: string, remainingCooldown: number }>({ status: 'IDLE', user: '', remainingCooldown: 0 });

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await fetch('/api/gemini-status');
        if (res.ok) {
          const data = await res.json();
          setApiStatus(data);
        }
      } catch (e) {
        if (e instanceof Error && e.message.includes('Failed to fetch')) {
          // Silently wait for server to be ready
        } else {
          console.error("Erro ao verificar status:", e);
        }
      }
    };
    
    checkStatus();
    const interval = setInterval(checkStatus, 5000); // Check every 5s
    return () => clearInterval(interval);
  }, []);

  const [isGeneratingScript, setIsGeneratingScript] = useState(false);

  const generateSalesScript = async () => {
    if (!searchState.selectedBusiness) return;
    setIsGeneratingScript(true);
    try {
      const biz = searchState.selectedBusiness;
      const suggestions = getOfferSuggestions(biz.category);
      
      const response = await withRetry(async () => {
        return await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: `Escreva um script de vendas curto e matador para o WhatsApp.
          Empresa: ${biz.name}
          Nicho: ${biz.category}
          Produtos FCW recomendados: ${suggestions.products.join(', ')}
          Estratégia sugerida: ${suggestions.hook}
          
          O script deve ser amigável, profissional e focar em como a FCW Distribuidora pode simplificar a vida deles. 
          Use a estratégia sugerida para criar conexão. 
          Mantenha o texto curto (máximo 3 parágrafos pequenos). 
          Use emojis moderadamente.`,
        });
      }, 3, 2000);

      const script = response.text || "Erro ao gerar script.";
      const updatedLead = { ...biz, salesScript: script };
      setHistory(prev => prev.map(b => b.id === biz.id ? updatedLead : b));
      setSearchState(s => s.selectedBusiness ? ({ ...s, selectedBusiness: updatedLead }) : s);
      saveLead(updatedLead);
    } catch (error) {
      console.error("Erro ao gerar script:", error);
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => ({
      date: date.split('-').slice(1).reverse().join('/'),
      leads: history.filter(h => h.contactedAt?.startsWith(date)).length
    }));
  }, [history]);

  const filteredResults = useMemo(() => {
    if (tempFilter === 'TODOS') return searchState.results;
    return searchState.results.filter(b => b.score === tempFilter);
  }, [searchState.results, tempFilter]);

  const exportLeads = () => {
    const headers = "Nome,Categoria,Telefone,Endereco,Distancia,Temperatura,Notas\n";
    const rows = searchState.results.map(b => 
      `"${b.name}","${b.category}","${b.phone}","${b.address}","${b.distance}","${b.score}","${b.notes}"`
    ).join("\n");
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `leads_fcw_${niche || 'geral'}.csv`;
    link.click();
  };

  const handleDeleteLead = async (id: string, e?: React.MouseEvent) => {
    console.log("handleDeleteLead called for id:", id);
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }

    setConfirmationModal({
      isOpen: true,
      title: 'Excluir Lead',
      message: 'Tem certeza que deseja excluir este lead do histórico?',
      onConfirm: async () => {
        setConfirmationModal(prev => ({ ...prev, isOpen: false }));
        // Optimistic Update: Remove immediately from UI
        const previousHistory = [...history];
        setHistory(prev => prev.filter(b => b.id !== id));
        
        if (searchState.selectedBusiness?.id === id) {
          setSearchState(s => ({ ...s, selectedBusiness: null }));
        }

        try {
          const res = await fetch(`/api/leads/${id}`, { method: 'DELETE' });
          
          if (!res.ok) {
            const errorData = await res.json().catch(() => ({}));
            throw new Error(errorData.error || 'Falha na comunicação com o servidor');
          }
          
          addLog('DELETE_LEAD', `Excluiu lead do histórico`);
          console.log("Lead deleted successfully on server");
        } catch (error: any) {
          console.error("Erro ao excluir lead:", error);
          // Revert UI on error
          setHistory(previousHistory);
          alert(`Não foi possível excluir o lead: ${error.message}`);
        }
      }
    });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          username: loginForm.user.trim(), 
          password: loginForm.pass 
        })
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        setIsLoggedIn(true);
        addLog('LOGIN', 'Iniciou sessão');
        
        // Lógica de saudação diária
        const today = new Date().toLocaleDateString();
        const lastLoginDate = localStorage.getItem(`lastLogin_${data.user.id}`);
        if (lastLoginDate !== today) {
          setShowGreeting(true);
          localStorage.setItem(`lastLogin_${data.user.id}`, today);
        }
      } else {
        setAuthError(data.error || 'Erro ao entrar');
      }
    } catch (error) {
      setAuthError('Erro de conexão com o servidor');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: registerForm.name.trim(), 
          username: registerForm.user.trim(), 
          email: registerForm.email.trim(),
          password: registerForm.pass,
          role: 'Vendedor'
        })
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        setIsLoggedIn(true);
        addLog('LOGIN', 'Registrou novo usuário e iniciou sessão');
        
        // Lógica de saudação diária para novos usuários
        const today = new Date().toLocaleDateString();
        setShowGreeting(true);
        localStorage.setItem(`lastLogin_${data.user.id}`, today);
      } else {
        setAuthError(data.error || 'Erro ao registrar');
      }
    } catch (error) {
      setAuthError('Erro de conexão com o servidor');
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    try {
      console.log('Enviando solicitação de reset para:', resetEmail);
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetEmail.trim() })
      });
      
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.indexOf("application/json") !== -1) {
        const data = await res.json();
        if (res.ok) {
          setAuthSuccess(data.message || 'Se o e-mail estiver cadastrado, você receberá uma nova senha.');
        } else {
          console.error('Erro do servidor:', data);
          setAuthError(data.error || 'Erro ao solicitar recuperação.');
        }
      } else {
        const text = await res.text();
        console.error('Resposta não-JSON do servidor:', text);
        setAuthError(`Erro no servidor: ${res.status} ${res.statusText}`);
      }
    } catch (error) {
      console.error('Erro de conexão:', error);
      setAuthError(`Erro de conexão: ${(error as Error).message}`);
    }
  };

  // Banner Carousel State
  const [currentBanner, setCurrentBanner] = useState(0);
  const banners = [
    {
      id: 1,
      title: "Maximize sua Conversão",
      subtitle: "A ferramenta definitiva para encontrar, qualificar e converter leads B2B com o poder da Inteligência Artificial.",
      tag: "Inteligência em Prospecção",
      image: "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&q=80&w=2000",
      color: "text-brand-yellow"
    },
    {
      id: 2,
      title: "Domine seu Mercado",
      subtitle: "Análise de concorrência em tempo real para você estar sempre um passo à frente nas negociações.",
      tag: "Estratégia Competitiva",
      image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=2000",
      color: "text-blue-400"
    },
    {
      id: 3,
      title: "Venda Mais Rápido",
      subtitle: "Scripts de vendas gerados por IA personalizados para cada perfil de cliente e nicho de mercado.",
      tag: "Automação de Vendas",
      image: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=2000",
      color: "text-green-400"
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  useEffect(() => {
    const fetchLocationAndWeather = async () => {
      setLoadingLocation(true);
      setLocationError(null);
      setWeatherError(null);

      const defaultLocation = {
        latitude: -25.4284,
        longitude: -49.2733,
        city: "Curitiba"
      };

      const fetchWeatherAndCity = async (latitude: number, longitude: number, cityName?: string) => {
        try {
          setLoadingWeather(true);
          
          // 1. Get Weather from Open-Meteo (Free, No Key)
          const weatherRes = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
          );
          
          if (!weatherRes.ok) throw new Error("Weather API error");
          const weatherData = await weatherRes.json();
          setTemperature(Math.round(weatherData.current_weather.temperature));

          // 2. Get City Name (if not provided)
          if (cityName) {
            setCity(cityName);
          } else {
            try {
              const cityRes = await fetch(
                `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=pt`
              );
              const cityData = await cityRes.json();
              setCity(cityData.city || cityData.locality || "Localização Desconhecida");
            } catch (err) {
              console.error("Error fetching city name:", err);
              setCity("Localização Detectada");
            }
          }

        } catch (error: any) {
          console.error("Error fetching weather:", error);
          setWeatherError(error.message);
          // Fallback display if weather fails
          setCity(cityName || "Curitiba");
          setTemperature(null);
        } finally {
          setLoadingWeather(false);
          setLoadingLocation(false);
        }
      };

      if (!navigator.geolocation) {
        // Fallback to default if no geo support
        await fetchWeatherAndCity(defaultLocation.latitude, defaultLocation.longitude, defaultLocation.city);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          fetchWeatherAndCity(position.coords.latitude, position.coords.longitude);
        },
        async (error) => {
          console.warn("Geolocation denied or failed, using default:", error);
          // Fallback to default on error
          await fetchWeatherAndCity(defaultLocation.latitude, defaultLocation.longitude, defaultLocation.city);
        },
        { enableHighAccuracy: false, timeout: 5000 }
      );
    };

    fetchLocationAndWeather();
  }, []);

  useEffect(() => {
    const checkAppointments = () => {
      const now = new Date();
      history.forEach(lead => {
        if (lead.scheduledAt) {
          const scheduledTime = new Date(lead.scheduledAt);
          const diff = scheduledTime.getTime() - now.getTime();
          
          // If appointment is in the next 15 minutes and not already notified
          if (diff > 0 && diff < 15 * 60 * 1000) {
            const notificationId = `notif-${lead.id}-${lead.scheduledAt}`;
            if (!notifications.find(n => n.id === notificationId)) {
              setNotifications(prev => [...prev, {
                id: notificationId,
                message: `Lembrete: Contato agendado com ${lead.name} às ${new Date(lead.scheduledAt).toLocaleTimeString()}`,
                lead
              }]);
            }
          }
        }
      });
    };

    const interval = setInterval(checkAppointments, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [history, notifications]);

  // Automatic Daily Report Notification at 18:00
  useEffect(() => {
    const checkDailyReport = () => {
      const now = new Date();
      // Check if it's 18:30 (or shortly after)
      if (now.getHours() === 18 && now.getMinutes() === 30) {
        if (user?.role === 'Administrador' || user?.role === 'SuperAdmin') {
           const reportId = `report-${now.toDateString()}`;
           // Check if we already notified today
           if (!notifications.find(n => n.id === reportId)) {
             // We can't easily add to notifications state without a proper type that supports system messages
             // So we'll just alert for now, or add a special "system" notification if the type allows
             // The current notification type expects a 'lead' object.
             
             // Let's just use alert and maybe set a flag if we had one.
             alert('🔔 Relatório Diário Disponível!\n\nO sistema compilou as atividades do dia. Acesse o Painel Administrativo > Relatórios para visualizar e salvar.');
           }
        }
      }
    };

    const interval = setInterval(checkDailyReport, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [user, notifications]);

  const nextBanner = () => setCurrentBanner((prev) => (prev + 1) % banners.length);
  const prevBanner = () => setCurrentBanner((prev) => (prev - 1 + banners.length) % banners.length);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!niche) return;

    // 1. Check/Acquire Lock
    try {
      const lockRes = await fetch('/api/gemini-lock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: user?.name || 'Usuário' })
      });

      if (!lockRes.ok) {
        const errorData = await lockRes.json();
        alert(`⚠️ ${errorData.error}`);
        return;
      }
    } catch (e) {
      console.error("Erro ao verificar status da API:", e);
      // If server check fails, we proceed cautiously or fallback
    }

    setSearchState(s => ({ ...s, loading: true, results: [] }));
    
    try {
      const excludeLeads = history.map(h => ({ name: h.name, phone: h.phone || '' }));
      // realSearch now handles retries and fallback internally, but if it throws, we catch here
      const results = await realSearch(niche, parseInt(leadCount), radius, searchType, excludeLeads);
      
      // Filter out leads that ANY user has already saved
      const newLeads = results.filter(biz => {
        const normName = (s?: string) => {
          if (!s) return '';
          return s.toLowerCase().trim()
            .replace(/\s+(ltda|me|epp|sa|s\.a\.|s\.a|inc|corp|grupo|cia|cia\.|companhia|industria|comercio|servicos|consultoria|gestao|participacoes|holding)\.?$/i, '')
            .replace(/\s+/g, ' ');
        };
        const normPhone = (s?: string) => s ? s.replace(/\D/g, '') : '';
        
        const bName = normName(biz.name);
        const bPhone = normPhone(biz.phone);
        
        const existing = history.find(h => {
          const hName = normName(h.name);
          const hPhone = normPhone(h.phone);
          
          if (bName && hName && bName === hName) return true;
          if (bPhone && hPhone && bPhone === hPhone && bPhone.length > 8) return true;
          return false;
        });
        
        // Exclude if it's already saved by ANY user
        return !existing;
      });

      setSearchState(s => ({ ...s, results: newLeads, loading: false }));
      
      const typeLabel = searchType === 'B2B' ? 'Empresas B2B' : 'Profissionais Liberais';
      addLog('BUSCA', `Minerou ${newLeads.length} leads REAIS de: ${niche} (${typeLabel}, Raio ${radius}km)`);
    } catch (error) {
      console.error("Erro na busca:", error);
      // Fallback manual se realSearch falhar completamente
      const mockResults = Array.from({ length: parseInt(leadCount) }).map((_, i) => ({
        id: `biz-${Date.now()}-${i}`,
        name: `${niche.toUpperCase()} ${['Real', 'Local', 'Serviços', 'Expert'][i % 4]} (Simulado)`,
        address: `Localização Simulada (Erro de API)`,
        phone: `(41) 9${Math.floor(Math.random() * 90000000 + 10000000)}`,
        whatsapp: `55419${Math.floor(Math.random() * 90000000 + 10000000)}`,
        category: niche,
        segment: 'Fallback',
        notes: '',
        distance: `${(Math.random() * radius).toFixed(1)} km`,
        score: (['QUENTE', 'MORNO', 'FRIO'][Math.floor(Math.random() * 3)]) as 'QUENTE' | 'MORNO' | 'FRIO',
        imageUrl: `https://picsum.photos/400/300?random=${i}`,
        salesScript: getOfferSuggestions(niche).hook
      }));
      
      setSearchState(s => ({ ...s, results: mockResults, loading: false }));
      
      const isQuotaError = error?.message?.includes('429') || 
                          error?.message?.toLowerCase().includes('quota') ||
                          error?.message?.toLowerCase().includes('rate limit');

      if (isQuotaError) {
        alert("⚠️ Limite de Cota do Google Atingido!\n\nO Google impõe um limite de buscas gratuitas por minuto. Para não te deixar parado, geramos alguns leads simulados baseados no seu nicho.\n\nVocê pode continuar trabalhando com estes ou tentar uma nova busca real em alguns minutos.");
      } else {
        alert("Atenção: A API de busca está instável no momento. Exibindo resultados simulados para você continuar trabalhando.");
      }
    } finally {
      // Release Lock (Start Cooldown)
      try {
        await fetch('/api/gemini-release', { method: 'POST' });
      } catch (e) {
        console.error("Erro ao liberar API:", e);
      }
    }
  };

  const handleSelectLead = (biz: Business) => {
    // Check if lead is already in history to show correct status/owner
    const normName = (s?: string) => {
      if (!s) return '';
      return s.toLowerCase().trim()
        .replace(/\s+(ltda|me|epp|sa|s\.a\.|s\.a|inc|corp|grupo|cia|cia\.|companhia|industria|comercio|servicos|consultoria|gestao|participacoes|holding)\.?$/i, '')
        .replace(/\s+/g, ' ');
    };
    const normPhone = (s?: string) => s ? s.replace(/\D/g, '') : '';
    
    const bName = normName(biz.name);
    const bPhone = normPhone(biz.phone);
    
    const existing = history.find(h => {
      const hName = normName(h.name);
      const hPhone = normPhone(h.phone);
      
      if (bName && hName && bName === hName) return true;
      if (bPhone && hPhone && bPhone === hPhone && bPhone.length > 8) return true;
      return false;
    });
    
    if (existing) {
      // If it exists, use the existing data (with owner info, notes, etc)
      setSearchState(s => ({ ...s, selectedBusiness: existing }));
    } else {
      // If new, just show it as a preview
      setSearchState(s => ({ ...s, selectedBusiness: biz }));
    }

    addLog('ABORDAGEM', `Visualizou lead: ${biz.name}`);
  };

  const handleSaveLead = async (leadToSave?: Business | any) => {
    // Se for passado um evento ou nada, usa o selecionado. Se for um objeto de negócio, usa ele.
    const biz = (leadToSave && leadToSave.id) ? leadToSave : searchState.selectedBusiness;
    
    if (!biz) return;

    const normName = (s?: string) => {
      if (!s) return '';
      return s.toLowerCase().trim()
        .replace(/\s+(ltda|me|epp|sa|s\.a\.|s\.a|inc|corp|grupo|cia|cia\.|companhia|industria|comercio|servicos|consultoria|gestao|participacoes|holding)\.?$/i, '')
        .replace(/\s+/g, ' ');
    };
    const normPhone = (s?: string) => s ? s.replace(/\D/g, '') : '';
    
    const bName = normName(biz.name);
    const bPhone = normPhone(biz.phone);
    
    const existing = history.find(h => {
      const hName = normName(h.name);
      const hPhone = normPhone(h.phone);
      
      if (bName && hName && bName === hName) return true;
      if (bPhone && hPhone && bPhone === hPhone && bPhone.length > 8) return true;
      return false;
    });
    
    if (existing && existing.contactedById && existing.contactedById !== user?.id) {
      alert(`Este lead já pertence a outro usuário (${existing.contactedByName}).`);
      return;
    }

    if (existing && existing.contactedById === user?.id) {
      alert('Você já salvou este lead.');
      return;
    }

    const targetLead = { 
      ...biz, 
      contactedAt: new Date().toISOString(), 
      savedAt: new Date().toISOString(),
      contactedById: user?.id, 
      contactedByName: user?.name 
    };
    
    // Optimistic update
    if (existing) {
      setHistory(prev => prev.map(h => h.id === existing.id ? targetLead : h));
    } else {
      setHistory(prev => [targetLead, ...prev]);
    }
    
    if (searchState.selectedBusiness?.id === targetLead.id || !searchState.selectedBusiness) {
        setSearchState(s => ({ ...s, selectedBusiness: targetLead }));
    }
    
    const success = await saveLead(targetLead);
    
    if (!success) {
      // Revert optimistic update
      if (existing) {
        setHistory(prev => prev.map(h => h.id === existing.id ? existing : h));
      } else {
        setHistory(prev => prev.filter(h => h.id !== targetLead.id));
      }
      if (searchState.selectedBusiness?.id === targetLead.id || !searchState.selectedBusiness) {
        setSearchState(s => ({ ...s, selectedBusiness: existing || biz }));
      }
      return;
    }
    
    addLog('ABORDAGEM', `Salvou lead em Meus Leads: ${targetLead.name}`);
    alert('Lead salvo com sucesso em "Meus Leads"!');
  };

  const handleUpdateNote = (notes: string) => {
    if (!searchState.selectedBusiness) return;
    const updatedLead = { ...searchState.selectedBusiness, notes };
    setHistory(prev => prev.map(b => b.id === updatedLead.id ? updatedLead : b));
    setSearchState(s => s.selectedBusiness ? ({ ...s, selectedBusiness: updatedLead }) : s);
    saveLead(updatedLead);
    addLog('UPDATE_NOTE', `Atualizou notas de ${updatedLead.name}`);
  };

  const handleExport = (format: 'pdf' | 'word' | 'excel') => {
    const leads = myWorkLeads;
    if (leads.length === 0) {
      alert('Nenhum lead para exportar.');
      return;
    }

    const userName = user?.name || 'Usuário';

    if (format === 'excel') {
      const csvContent = "data:text/csv;charset=utf-8," 
        + `Relatório gerado por: ${userName}\n\n`
        + "Nome,Endereço,Telefone,Categoria,Status,Notas,Salvo Em\n"
        + leads.map(l => `"${l.name}","${l.address}","${l.phone}","${l.category}","${l.status || 'Novo'}","${l.notes || ''}","${new Date(l.savedAt || l.contactedAt!).toLocaleString()}"`).join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `leads_${userName.replace(/\s+/g, '_').toLowerCase()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else if (format === 'word') {
      const htmlContent = `
        <html>
          <head>
            <meta charset="utf-8">
            <title>Relatório de Leads</title>
            <style>
              body { font-family: Arial, sans-serif; }
              table { width: 100%; border-collapse: collapse; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; }
            </style>
          </head>
          <body>
            <h1>Relatório de Leads - FCW Leads</h1>
            <p><strong>Gerado por:</strong> ${userName}</p>
            <p><strong>Data:</strong> ${new Date().toLocaleString()}</p>
            <table>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Endereço</th>
                  <th>Telefone</th>
                  <th>Categoria</th>
                  <th>Status</th>
                  <th>Notas</th>
                  <th>Salvo Em</th>
                </tr>
              </thead>
              <tbody>
                ${leads.map(l => `
                  <tr>
                    <td>${l.name}</td>
                    <td>${formatAddressWithRedCepHtml(l.address)}</td>
                    <td>${l.phone}</td>
                    <td>${l.category}</td>
                    <td>${l.status || 'Novo'}</td>
                    <td>${l.notes || ''}</td>
                    <td>${new Date(l.savedAt || l.contactedAt!).toLocaleString()}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </body>
        </html>
      `;
      const blob = new Blob(['\ufeff', htmlContent], { type: 'application/msword' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `leads_${userName.replace(/\s+/g, '_').toLowerCase()}.doc`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else if (format === 'pdf') {
      const printWindow = window.open('', '_blank');
      if (!printWindow) return;

      const htmlContent = `
        <html>
          <head>
            <title>Relatório de Leads - FCW</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              h1 { color: #333; text-align: center; }
              .header-info { text-align: center; margin-bottom: 20px; color: #666; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #ddd; padding: 10px; text-align: left; font-size: 12px; }
              th { background-color: #f4f4f4; font-weight: bold; }
              tr:nth-child(even) { background-color: #f9f9f9; }
            </style>
          </head>
          <body>
            <h1>Relatório de Leads - FCW Leads</h1>
            <div class="header-info">
              <p><strong>Gerado por:</strong> ${userName}</p>
              <p><strong>Data:</strong> ${new Date().toLocaleString()}</p>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Endereço</th>
                  <th>Telefone</th>
                  <th>Categoria</th>
                  <th>Status</th>
                  <th>Notas</th>
                  <th>Salvo Em</th>
                </tr>
              </thead>
              <tbody>
                ${leads.map(l => `
                  <tr>
                    <td>${l.name}</td>
                    <td>${formatAddressWithRedCepHtml(l.address)}</td>
                    <td>${l.phone}</td>
                    <td>${l.category}</td>
                    <td>${l.status || 'Novo'}</td>
                    <td>${l.notes || ''}</td>
                    <td>${new Date(l.savedAt || l.contactedAt!).toLocaleString()}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            <script>
              window.onload = function() { window.print(); window.close(); }
            </script>
          </body>
        </html>
      `;
      
      printWindow.document.write(htmlContent);
      printWindow.document.close();
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isTyping) return;

    const userMsg = chatInput.trim();
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatInput('');
    setIsTyping(true);

    try {
      const response = await withRetry(async () => {
        return await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: `Você é o Assistente de Vendas da FCW Leads. Seu objetivo é ajudar o usuário a usar a ferramenta e dar dicas de vendas.
          Contexto do Usuário: ${user?.name}, Função: ${user?.role}.
          Número de leads na base: ${history.length}.
          
          Pergunta do usuário: ${userMsg}
          
          Responda de forma curta, motivadora e profissional. Se ele perguntar como usar algo, refira-se ao Guia de Uso.`,
        });
      }, 3, 2000);

      const aiMsg = response.text || "Desculpe, tive um problema ao processar sua solicitação.";
      setChatMessages(prev => [...prev, { role: 'ai', text: aiMsg }]);
    } catch (error) {
      console.error("Erro no chat IA:", error);
      setChatMessages(prev => [...prev, { role: 'ai', text: "Erro de conexão com a inteligência artificial." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const myWorkLeads = useMemo(() => {
    return history.filter(b => {
      const isMyWork = user?.role === 'Vendedor' ? b.contactedById === user.id : true;
      const matchesDate = filterDate ? b.contactedAt?.startsWith(filterDate) : true;
      const matchesSearch = myLeadsSearch ? (b.name.toLowerCase().includes(myLeadsSearch.toLowerCase()) || b.category.toLowerCase().includes(myLeadsSearch.toLowerCase())) : true;
      return isMyWork && matchesDate && matchesSearch;
    });
  }, [history, user, filterDate, myLeadsSearch]);

  const paginatedLeads = useMemo(() => {
    return myWorkLeads.slice(0, visibleCount);
  }, [myWorkLeads, visibleCount]);

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen relative flex items-center justify-center p-4 sm:p-6 md:p-8 overflow-x-hidden overflow-y-auto">
        {/* Background Image with Full Width */}
        <div className="absolute inset-0 z-0">
          <img 
            key={bgIndex}
            src={BACKGROUND_IMAGES[bgIndex]} 
            alt="Professional Background" 
            className="w-full h-full object-cover animate-fade-in"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-brand-dark/80 backdrop-blur-[2px]" />
          <div className="absolute inset-0 bg-gradient-to-b from-brand-blue/20 via-transparent to-brand-dark/90" />
        </div>

        {/* Central Content Container */}
        <div className="relative z-10 w-full max-w-5xl flex flex-col items-center gap-6 sm:gap-8 md:gap-12 animate-fade-in my-auto py-8">
          
          {/* Auth Panel (Centered) with Animated Gradient Border and Glow */}
          <div className="w-full max-w-lg p-[3px] sm:p-[4px] bg-gradient-to-r from-brand-blue via-brand-yellow to-brand-blue bg-[length:200%_auto] animate-gradient-xy rounded-[2.5rem] sm:rounded-[3.5rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] relative group">
            {/* Glow Effect behind the panel */}
            <div className="absolute -inset-4 bg-gradient-to-r from-brand-blue/20 via-brand-yellow/20 to-brand-blue/20 blur-2xl opacity-50 group-hover:opacity-100 transition-opacity duration-1000 rounded-[3rem] sm:rounded-[4rem] pointer-events-none"></div>
            
            <div className="w-full h-full bg-white rounded-[2.5rem] sm:rounded-[3.5rem] p-6 sm:p-8 md:p-12 relative overflow-hidden shadow-[inset_0_0_40px_rgba(0,114,206,0.03)]">
              {/* 3D Depth Effect Layer */}
              <div className="absolute inset-0 rounded-[2.5rem] sm:rounded-[3.5rem] shadow-[inset_0_2px_4px_rgba(255,255,255,1),inset_0_-2px_4px_rgba(0,0,0,0.05)] pointer-events-none"></div>

              {/* Logo Section with Animation */}
            <div className="flex flex-col items-center mb-6 sm:mb-8 group">
              <div className="relative flex items-center gap-3 sm:gap-4 animate-float">
                {/* Animated Icon */}
                <div className="relative w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center">
                  <div className="absolute inset-0 bg-brand-blue rounded-2xl blur-xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
                  <div className="absolute inset-2 bg-brand-yellow rounded-xl blur-lg opacity-10 group-hover:opacity-30 transition-opacity animate-pulse"></div>
                  
                  <div className="relative z-10 w-10 h-10 sm:w-12 sm:h-12 bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-100 flex items-center justify-center overflow-hidden group-hover:scale-110 transition-transform duration-500">
                    <div className="flex items-end gap-1 sm:gap-1.5">
                      <div className="w-1.5 h-4 sm:w-2 sm:h-5 bg-brand-blue rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                      <div className="w-1.5 h-6 sm:w-2 sm:h-8 bg-brand-yellow rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-1.5 h-3 sm:w-2 sm:h-4 bg-brand-blue rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-tr from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                  </div>
                </div>

                {/* Text Logo */}
                <div className="flex flex-col -space-y-1 sm:-space-y-2">
                  <span className="text-3xl sm:text-4xl font-black text-brand-blue tracking-tighter">FCW</span>
                  <span className="text-2xl sm:text-3xl font-black text-brand-yellow tracking-tighter">LEADS</span>
                </div>
              </div>
            </div>

            {/* Header */}
            <div className="mb-6 sm:mb-8 text-center">
              <h2 className="text-2xl sm:text-3xl font-black text-brand-dark tracking-tighter mb-1 sm:mb-2">
                {isResettingPassword ? 'Recuperar Acesso' : (isRegistering ? 'Criar Nova Conta' : 'Acesse sua Conta')}
              </h2>
              <p className="text-gray-400 font-bold text-[9px] sm:text-[10px] uppercase tracking-widest">
                {isResettingPassword ? 'Instruções via e-mail' : (isRegistering ? 'Comece agora mesmo' : 'Insira seus dados de acesso')}
              </p>
            </div>

            {/* Tabs */}
            {!isResettingPassword && (
              <div className="flex bg-gray-100/50 p-1.5 rounded-xl sm:rounded-2xl mb-6 sm:mb-8 border border-gray-200/50 shadow-inner">
                <button 
                  onClick={() => { setIsRegistering(false); setAuthError(''); setAuthSuccess(''); }}
                  className={`flex-1 py-3 sm:py-4 text-[9px] sm:text-[10px] font-black uppercase tracking-widest rounded-lg sm:rounded-xl transition-all ${!isRegistering ? 'bg-white text-brand-blue shadow-[0_4px_12px_rgba(0,0,0,0.08)]' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  Entrar
                </button>
                <button 
                  onClick={() => { setIsRegistering(true); setAuthError(''); setAuthSuccess(''); }}
                  className={`flex-1 py-3 sm:py-4 text-[9px] sm:text-[10px] font-black uppercase tracking-widest rounded-lg sm:rounded-xl transition-all ${isRegistering ? 'bg-white text-brand-blue shadow-[0_4px_12px_rgba(0,0,0,0.08)]' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  Cadastrar
                </button>
              </div>
            )}

            {authError && (
              <div className="mb-6 p-4 sm:p-5 bg-red-50 border-l-4 border-red-500 text-red-600 text-[10px] sm:text-[11px] font-bold rounded-r-xl sm:rounded-r-2xl flex items-center gap-3 sm:gap-4 animate-shake shadow-sm">
                <AlertTriangle size={18} className="sm:w-5 sm:h-5" />
                {authError}
              </div>
            )}

            {authSuccess && (
              <div className="mb-6 p-4 sm:p-5 bg-green-50 border-l-4 border-green-500 text-green-600 text-[10px] sm:text-[11px] font-bold rounded-r-xl sm:rounded-r-2xl flex items-center gap-3 sm:gap-4 shadow-sm">
                <CheckCircle2 size={18} className="sm:w-5 sm:h-5" />
                {authSuccess}
              </div>
            )}

            {isResettingPassword ? (
              <form onSubmit={handleResetPassword} className="space-y-5 sm:space-y-6">
                <div className="space-y-2 sm:space-y-3">
                  <label className="text-[9px] sm:text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">E-mail Cadastrado</label>
                  <div className="relative">
                    <Mail className="absolute left-4 sm:left-5 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                    <input 
                      type="email" 
                      placeholder="exemplo@email.com" 
                      className="w-full h-12 sm:h-14 pl-12 sm:pl-14 pr-6 bg-gray-50 rounded-xl sm:rounded-2xl border-2 border-gray-100 font-bold text-brand-dark outline-none focus:border-brand-blue/20 focus:bg-white focus:shadow-[0_0_20px_rgba(0,153,216,0.05)] transition-all" 
                      value={resetEmail} 
                      onChange={e => setResetEmail(e.target.value)} 
                      required 
                    />
                  </div>
                </div>
                <button className="w-max px-8 sm:px-12 mx-auto bg-brand-blue text-white h-12 sm:h-14 rounded-xl sm:rounded-2xl font-black uppercase text-[10px] sm:text-xs border-2 border-brand-yellow shadow-[0_4px_0_0_#EAB308] hover:bg-brand-yellow hover:border-brand-blue hover:text-brand-dark hover:translate-y-[-2px] hover:shadow-[0_6px_0_0_#0072CE] active:translate-y-[2px] active:shadow-none transition-all duration-150 flex items-center justify-center gap-2 sm:gap-3">
                  Enviar Instruções <Send size={16} />
                </button>
                <button 
                  type="button" 
                  onClick={() => { setIsResettingPassword(false); setAuthError(''); setAuthSuccess(''); }} 
                  className="w-full text-[9px] sm:text-[10px] font-black text-gray-400 uppercase tracking-widest hover:text-brand-blue transition-colors text-center"
                >
                  Voltar para o Login
                </button>
              </form>
            ) : isRegistering ? (
              <form onSubmit={handleRegister} className="space-y-4 sm:space-y-5">
                <div className="space-y-1.5 sm:space-y-2">
                  <label className="text-[9px] sm:text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Nome Completo</label>
                  <input 
                    type="text" 
                    placeholder="Seu Nome" 
                    className="w-full h-12 sm:h-14 px-5 sm:px-6 bg-gray-50 rounded-xl sm:rounded-2xl border-2 border-gray-100 font-bold text-brand-dark outline-none focus:border-brand-blue/20 focus:bg-white focus:shadow-[0_0_20px_rgba(0,153,216,0.05)] transition-all" 
                    value={registerForm.name} 
                    onChange={e => setRegisterForm({...registerForm, name: e.target.value})} 
                    required 
                  />
                </div>
                <div className="space-y-1.5 sm:space-y-2">
                  <label className="text-[9px] sm:text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Usuário</label>
                  <input 
                    type="text" 
                    placeholder="nomeusuario" 
                    className="w-full h-12 sm:h-14 px-5 sm:px-6 bg-gray-50 rounded-xl sm:rounded-2xl border-2 border-gray-100 font-bold text-brand-dark outline-none focus:border-brand-blue/20 focus:bg-white focus:shadow-[0_0_20px_rgba(0,153,216,0.05)] transition-all" 
                    value={registerForm.user} 
                    onChange={e => setRegisterForm({...registerForm, user: e.target.value})} 
                    required 
                  />
                </div>
                <div className="space-y-1.5 sm:space-y-2">
                  <label className="text-[9px] sm:text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">E-mail</label>
                  <input 
                    type="email" 
                    placeholder="seu@email.com" 
                    className="w-full h-12 sm:h-14 px-5 sm:px-6 bg-gray-50 rounded-xl sm:rounded-2xl border-2 border-gray-100 font-bold text-brand-dark outline-none focus:border-brand-blue/20 focus:bg-white focus:shadow-[0_0_20px_rgba(0,153,216,0.05)] transition-all" 
                    value={registerForm.email} 
                    onChange={e => setRegisterForm({...registerForm, email: e.target.value})} 
                    required 
                  />
                </div>
                <div className="space-y-1.5 sm:space-y-2">
                  <label className="text-[9px] sm:text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Senha</label>
                  <div className="relative">
                    <input 
                      type={showPassword ? "text" : "password"} 
                      placeholder="••••••••" 
                      className="w-full h-12 sm:h-14 pl-5 sm:pl-6 pr-12 sm:pr-14 bg-gray-50 rounded-xl sm:rounded-2xl border-2 border-gray-100 font-bold text-brand-dark outline-none focus:border-brand-blue/20 focus:bg-white focus:shadow-[0_0_20px_rgba(0,153,216,0.05)] transition-all" 
                      value={registerForm.pass} 
                      onChange={e => setRegisterForm({...registerForm, pass: e.target.value})} 
                      required 
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 sm:right-5 top-1/2 -translate-y-1/2 text-gray-300 hover:text-brand-blue transition-colors"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                <button className="w-max px-8 sm:px-12 mx-auto bg-brand-blue text-white h-12 sm:h-14 rounded-xl sm:rounded-2xl font-black uppercase text-[10px] sm:text-xs border-2 border-brand-yellow shadow-[0_4px_0_0_#EAB308] hover:bg-brand-yellow hover:border-brand-blue hover:text-brand-dark hover:translate-y-[-2px] hover:shadow-[0_6px_0_0_#0072CE] active:translate-y-[2px] active:shadow-none transition-all duration-150 flex items-center justify-center gap-2 sm:gap-3 mt-4">
                  Criar Minha Conta <UserPlus size={16} />
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-5 sm:space-y-6">
                <div className="space-y-2 sm:space-y-3">
                  <label className="text-[9px] sm:text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Usuário ou E-mail</label>
                  <div className="relative">
                    <UserIcon className="absolute left-4 sm:left-5 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                    <input 
                      type="text" 
                      placeholder="Seu login" 
                      className="w-full h-12 sm:h-14 pl-12 sm:pl-14 pr-6 bg-gray-50 rounded-xl sm:rounded-2xl border-2 border-gray-100 font-bold text-brand-dark outline-none focus:border-brand-blue/20 focus:bg-white focus:shadow-[0_0_20px_rgba(0,153,216,0.05)] transition-all" 
                      value={loginForm.user} 
                      onChange={e => setLoginForm({...loginForm, user: e.target.value})} 
                      required 
                    />
                  </div>
                </div>
                <div className="space-y-2 sm:space-y-3">
                  <div className="flex justify-between items-center px-1">
                    <label className="text-[9px] sm:text-[10px] font-black text-gray-400 uppercase tracking-widest">Senha</label>
                    <button 
                      type="button" 
                      onClick={() => { setIsResettingPassword(true); setAuthError(''); setAuthSuccess(''); }}
                      className="text-[9px] sm:text-[10px] font-black text-brand-blue uppercase tracking-widest hover:text-brand-dark transition-colors"
                    >
                      Esqueceu?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-4 sm:left-5 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                    <input 
                      type={showPassword ? "text" : "password"} 
                      placeholder="••••••••" 
                      className="w-full h-12 sm:h-14 pl-12 sm:pl-14 pr-12 sm:pr-14 bg-gray-50 rounded-xl sm:rounded-2xl border-2 border-gray-100 font-bold text-brand-dark outline-none focus:border-brand-blue/20 focus:bg-white focus:shadow-[0_0_20px_rgba(0,153,216,0.05)] transition-all" 
                      value={loginForm.pass} 
                      onChange={e => setLoginForm({...loginForm, pass: e.target.value})} 
                      required 
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 sm:right-5 top-1/2 -translate-y-1/2 text-gray-300 hover:text-brand-blue transition-colors"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                <button className="w-max px-8 sm:px-12 mx-auto bg-brand-blue text-white h-12 sm:h-14 rounded-xl sm:rounded-2xl font-black uppercase text-[10px] sm:text-xs border-2 border-brand-yellow shadow-[0_4px_0_0_#EAB308] hover:bg-brand-yellow hover:border-brand-blue hover:text-brand-dark hover:translate-y-[-2px] hover:shadow-[0_6px_0_0_#0072CE] active:translate-y-[2px] active:shadow-none transition-all duration-150 flex items-center justify-center gap-2 sm:gap-3 mt-4">
                  Entrar no Sistema <UserIcon size={16} />
                </button>
              </form>
            )}

            {/* Footer Info */}
            <div className="mt-8 sm:mt-10 text-center">
              <p className="text-gray-400 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest">
                © {new Date().getFullYear()} FCW Leads • Todos os direitos reservados
              </p>
              <p className="text-gray-400 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest mt-1.5 sm:mt-2">
                Desenvolvido Por <span className="text-brand-yellow">Josue Santana</span> 41 99177-0940
              </p>
            </div>
            </div>
          </div>

          {/* Features Row (Now Below the Panel) */}
          <div className="flex flex-wrap justify-center gap-4 sm:gap-6 md:gap-8 pt-2 sm:pt-4 animate-slide-up">
            <div className="flex items-center gap-3 sm:gap-4 bg-white/10 backdrop-blur-md p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-white/20">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-brand-yellow rounded-lg sm:rounded-xl flex items-center justify-center text-brand-dark shadow-lg shadow-brand-yellow/20">
                <CheckCircle2 size={18} className="sm:w-5 sm:h-5" />
              </div>
              <div className="text-left">
                <h4 className="text-white font-bold text-xs sm:text-sm">Gestão em Tempo Real</h4>
                <p className="text-white/40 text-[9px] sm:text-[10px] uppercase tracking-wider">Precisão absoluta em cada lead.</p>
              </div>
            </div>
            <div className="flex items-center gap-3 sm:gap-4 bg-white/5 backdrop-blur-md p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-white/10">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-brand-blue rounded-lg sm:rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand-blue/20">
                <CheckCircle2 size={18} className="sm:w-5 sm:h-5" />
              </div>
              <div className="text-left">
                <h4 className="text-white font-bold text-xs sm:text-sm">Automação Inteligente</h4>
                <p className="text-white/40 text-[10px] uppercase tracking-wider">Escalone com tecnologia de ponta.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-brand-light font-sans overflow-hidden relative">
      {/* Greeting Popup */}
      {showGreeting && <GreetingPopup onClose={() => setShowGreeting(false)} user={user} />}
      
      {/* API Status Banner */}
      {apiStatus.status !== 'IDLE' && (
        <div className={`absolute top-0 left-0 w-full z-[100] px-4 py-2 text-center text-xs font-bold uppercase tracking-widest text-white shadow-md flex items-center justify-center gap-2 ${
          apiStatus.status === 'BUSY' ? 'bg-red-500' : 'bg-orange-500'
        }`}>
          {apiStatus.status === 'BUSY' && (
            <>
              <AlertTriangle size={14} />
              <span>SISTEMA EM USO POR: {apiStatus.user}. AGUARDE SUA VEZ.</span>
            </>
          )}
          {apiStatus.status === 'COOLDOWN' && (
            <>
              <Clock size={14} />
              <span>API EM RESFRIAMENTO. LIBERA EM: {apiStatus.remainingCooldown}s</span>
            </>
          )}
        </div>
      )}

      {/* Sidebar Navigation */}
      <aside className="w-20 lg:w-72 bg-brand-dark flex flex-col justify-between py-8 px-4 shadow-2xl z-50 transition-all duration-300">
        <div className="flex flex-col gap-10">
          <div className="flex items-center justify-center lg:justify-start gap-4 px-2">
            <div className="bg-gradient-to-br from-brand-blue to-indigo-600 p-2.5 rounded-2xl shadow-lg border-2 border-white/10 flex items-center justify-center group-hover:scale-105 transition-transform">
              <img 
                src="/assets/icon-fcw.png" 
                alt="FCW Icon" 
                className="w-7 h-7 object-contain brightness-0 invert" 
                onError={(e) => e.currentTarget.src = 'https://placehold.co/32x32/white/0099D8?text=FCW'} 
              />
            </div>
            <div className="hidden lg:block text-white">
              <h1 className="text-xl font-black uppercase tracking-tighter leading-none tracking-tight">FCW LEADS</h1>
              <p className="text-[9px] font-bold text-brand-yellow uppercase tracking-[0.2em] mt-1 opacity-90">Inteligência CRM</p>
            </div>
          </div>

          <nav className="flex flex-col gap-2">
            <button 
              onClick={() => setActiveTab('home')} 
              className={`p-4 rounded-2xl transition-all flex items-center gap-4 group ${activeTab === 'home' ? 'bg-brand-blue text-white shadow-lg shadow-blue-900/50' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
              title="Explorar"
            >
              <Search size={20} className={activeTab === 'home' ? 'text-white' : 'group-hover:text-brand-yellow transition-colors'} />
              <span className="hidden lg:block text-[11px] font-black uppercase tracking-wider">Explorar</span>
            </button>
            
            <button 
              onClick={() => setActiveTab('leads')} 
              className={`p-4 rounded-2xl transition-all flex items-center gap-4 group ${activeTab === 'leads' ? 'bg-brand-blue text-white shadow-lg shadow-blue-900/50' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
              title="Meus Leads"
            >
              <Briefcase size={20} className={activeTab === 'leads' ? 'text-white' : 'group-hover:text-brand-yellow transition-colors'} />
              <span className="hidden lg:block text-[11px] font-black uppercase tracking-wider">Meus Leads</span>
            </button>
            
            <button 
              onClick={() => setActiveTab('competitors')} 
              className={`p-4 rounded-2xl transition-all flex items-center gap-4 group ${activeTab === 'competitors' ? 'bg-brand-blue text-white shadow-lg shadow-blue-900/50' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
              title="Análise de Concorrência"
            >
              <Radar size={20} className={activeTab === 'competitors' ? 'text-white' : 'group-hover:text-brand-yellow transition-colors'} />
              <span className="hidden lg:block text-[11px] font-black uppercase tracking-wider">Concorrência</span>
            </button>

            <button 
              onClick={() => setActiveTab('guide')} 
              className={`p-4 rounded-2xl transition-all flex items-center gap-4 group ${activeTab === 'guide' ? 'bg-brand-blue text-white shadow-lg shadow-blue-900/50' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
              title="Guia de Uso"
            >
              <BookOpen size={20} className={activeTab === 'guide' ? 'text-white' : 'group-hover:text-brand-yellow transition-colors'} />
              <span className="hidden lg:block text-[11px] font-black uppercase tracking-wider">Guia de Uso</span>
            </button>

            <button 
              onClick={() => setActiveTab('pricing')} 
              className={`p-4 rounded-2xl transition-all flex items-center gap-4 group ${activeTab === 'pricing' ? 'bg-brand-blue text-white shadow-lg shadow-blue-900/50' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
              title="Custo da Aplicação"
            >
              <ShoppingCart size={20} className={activeTab === 'pricing' ? 'text-white' : 'group-hover:text-brand-yellow transition-colors'} />
              <span className="hidden lg:block text-[11px] font-black uppercase tracking-wider">Custo App</span>
            </button>

            {(user?.role === 'Administrador' || user?.role === 'SuperAdmin') && (
              <button 
                onClick={() => setActiveTab('dashboard')} 
                className={`p-4 rounded-2xl transition-all flex items-center gap-4 group ${activeTab === 'dashboard' ? 'bg-brand-yellow text-brand-dark shadow-lg shadow-yellow-500/30' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                title="Painel de Gestão"
              >
                <LayoutDashboard size={20} className={activeTab === 'dashboard' ? 'text-brand-dark' : 'group-hover:text-brand-yellow transition-colors'} />
                <span className="hidden lg:block text-[11px] font-black uppercase tracking-wider">Painel de Gestão</span>
              </button>
            )}

            {user?.role === 'SuperAdmin' && (
              <button 
                onClick={() => setActiveTab('logs')} 
                className={`p-4 rounded-2xl transition-all flex items-center gap-4 group ${activeTab === 'logs' ? 'bg-red-600 text-white shadow-lg shadow-red-900/50' : 'text-gray-400 hover:bg-white/5 hover:text-red-400'}`}
                title="Auditoria"
              >
                <ShieldCheck size={20} className={activeTab === 'logs' ? 'text-white' : 'group-hover:text-red-400 transition-colors'} />
                <span className="hidden lg:block text-[11px] font-black uppercase tracking-wider">Auditoria</span>
              </button>
            )}

            {(user?.role === 'Administrador' || user?.role === 'SuperAdmin') && (
              <button 
                onClick={() => setActiveTab('reports')} 
                className={`p-4 rounded-2xl transition-all flex items-center gap-4 group ${activeTab === 'reports' ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/50' : 'text-gray-400 hover:bg-white/5 hover:text-purple-400'}`}
                title="Relatórios Detalhados"
              >
                <FileText size={20} className={activeTab === 'reports' ? 'text-white' : 'group-hover:text-purple-400 transition-colors'} />
                <span className="hidden lg:block text-[11px] font-black uppercase tracking-wider">Relatórios</span>
              </button>
            )}

          </nav>
        </div>

        <div className="flex flex-col gap-4">
          <div className="hidden lg:block bg-white/5 p-4 rounded-2xl border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-blue to-purple-600 flex items-center justify-center text-white font-black text-xs">
                {user?.name.charAt(0)}
              </div>
              <div className="overflow-hidden">
                <p className="text-white text-[11px] font-black uppercase truncate">{user?.name}</p>
                <p className="text-gray-400 text-[9px] font-bold uppercase tracking-wider truncate">{user?.role}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setIsLoggedIn(false)} className="flex-1 bg-brand-yellow text-brand-dark py-2 rounded-xl text-[10px] font-black uppercase hover:bg-white hover:text-brand-dark transition-colors flex items-center justify-center gap-2">
                <LogOut size={14} /> Sair
              </button>
              <button onClick={() => setShowAbsencePanel(true)} className="flex-1 bg-brand-blue/80 text-white py-2 rounded-xl text-[10px] font-black uppercase hover:bg-brand-blue transition-colors flex items-center justify-center gap-2" title="Registrar Ausência">
                <Clock size={14} /> Ausência
              </button>
            </div>
          </div>
          
          <button onClick={() => setIsLoggedIn(false)} className="lg:hidden p-4 bg-white/5 text-gray-400 hover:text-white hover:bg-red-500/20 rounded-2xl transition-all flex justify-center">
            <LogOut size={20} />
          </button>

          <div className="hidden lg:flex flex-col items-center text-center">
            <p className="text-[9px] text-gray-600 font-bold uppercase tracking-widest">FCW Leads v2.0</p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 h-full overflow-y-auto overflow-x-hidden bg-white relative">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-100 px-8 py-4 sticky top-0 z-40 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-6">
            <div className="lg:hidden bg-white p-2 rounded-xl shadow-sm border border-gray-100">
              <img 
                src="/assets/icon-fcw.png" 
                alt="FCW Icon" 
                className="w-8 h-8 object-contain" 
                onError={(e) => e.currentTarget.src = 'https://placehold.co/32x32/white/0099D8?text=FCW'} 
              />
            </div>
            <div className="flex flex-col">
              <h2 className="text-xl font-black text-brand-dark uppercase tracking-tighter leading-none">
                {activeTab === 'home' && 'Explorar Mercado'}
                {activeTab === 'leads' && 'Gestão de Leads'}
                {activeTab === 'competitors' && 'Análise de Concorrência'}
                {activeTab === 'dashboard' && 'Painel de Gestão'}
                {activeTab === 'logs' && 'Auditoria do Sistema'}
                {activeTab === 'guide' && 'Guia do Usuário'}
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                  {loadingLocation ? (
                    "Localizando..."
                  ) : (
                    <>
                      <MapPin size={10} className="text-brand-blue" /> {city || 'Localização Indisponível'}
                    </>
                  )}
                </span>
                <span className="text-gray-300">|</span>
                <span className="text-[10px] font-bold text-brand-blue uppercase tracking-widest flex items-center gap-1">
                  {loadingWeather ? (
                    "Carregando..."
                  ) : (
                    <>
                      <Thermometer size={10} /> {temperature !== null ? `${temperature.toFixed(1)}°C` : '--°C'}
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center">
              <img 
                src="https://i.imgur.com/MAmYmNC.png" 
                alt="FCW Leads" 
                className="h-8 object-contain" 
                onError={(e) => e.currentTarget.src = 'https://placehold.co/120x30/white/0099D8?text=FCW+Leads'} 
              />
            </div>
            <div className="flex items-center gap-4 pl-6 border-l border-gray-200">
              <div className="text-right hidden sm:block">
                <p className="text-[12px] font-black text-brand-dark uppercase leading-none">{user?.name}</p>
                <p className="text-[10px] font-bold text-brand-blue uppercase tracking-wider mt-1.5">{user?.role}</p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-blue to-indigo-600 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-blue-500/20 border-2 border-white">
                {user?.name.charAt(0)}
              </div>
              <button 
                onClick={() => setIsLoggedIn(false)}
                className="ml-2 p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                title="Sair"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </header>
        {successMessage && (
          <div className="absolute top-8 right-8 bg-green-500 text-white py-3 px-6 rounded-2xl shadow-lg animate-slide-in z-50">
            <p className="font-bold text-sm">{successMessage}</p>
          </div>
        )}
        {/* Top Bar Mobile/Desktop */}
        <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-md px-8 py-4 flex justify-between items-center border-b border-gray-100 lg:hidden">
          <span className="font-black text-xl tracking-tighter text-brand-dark">FCW <span className="text-brand-blue text-[10px] uppercase">Leads</span></span>
          <div className="w-8 h-8 rounded-full bg-brand-blue text-white flex items-center justify-center font-bold text-xs">
            {user?.name.charAt(0)}
          </div>
        </div>

        <div className="max-w-[1600px] mx-auto p-4 md:p-8 space-y-8">
          {activeTab === 'home' && (
            <>
              {/* Banner Carousel Section */}
              <div className="relative h-64 md:h-80 lg:h-96 bg-brand-dark rounded-[3rem] overflow-hidden shadow-2xl border-4 border-white group">
                {banners.map((banner, index) => (
                  <div 
                    key={banner.id}
                    className={`absolute inset-0 transition-opacity duration-1000 ${index === currentBanner ? 'opacity-100' : 'opacity-0'}`}
                  >
                    <img src={banner.image} className="w-full h-full object-cover opacity-20 group-hover:scale-105 transition-transform duration-[10s]" alt="Banner" />
                    <div className="absolute inset-0 flex flex-col justify-center items-center text-center px-10">
                      <div className="bg-white/10 backdrop-blur-sm px-6 py-2 rounded-full mb-6 border border-white/20 animate-bounce">
                        <p className={`text-[11px] font-black uppercase tracking-[0.4em] ${banner.color}`}>{banner.tag}</p>
                      </div>
                      <h2 className="text-white text-3xl md:text-6xl font-black uppercase italic tracking-tighter leading-[0.9] mb-6 drop-shadow-2xl">
                        {banner.title.split(' ').slice(0, -1).join(' ')} <br /><span className={banner.color}>{banner.title.split(' ').slice(-1)}</span>
                      </h2>
                      <p className="text-gray-300 font-bold max-w-2xl text-sm md:text-lg leading-relaxed hidden md:block">
                        {banner.subtitle}
                      </p>
                    </div>
                  </div>
                ))}
                
                {/* Carousel Controls */}
                <button onClick={prevBanner} className="absolute left-8 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 p-3 rounded-full backdrop-blur-md transition-all text-white border border-white/10 group-hover:opacity-100 opacity-0">
                  <ChevronLeft size={24} />
                </button>
                <button onClick={nextBanner} className="absolute right-8 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 p-3 rounded-full backdrop-blur-md transition-all text-white border border-white/10 group-hover:opacity-100 opacity-0">
                  <ChevronRight size={24} />
                </button>
                
                {/* Indicators */}
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
                  {banners.map((_, idx) => (
                    <button 
                      key={idx}
                      onClick={() => setCurrentBanner(idx)}
                      className={`w-2 h-2 rounded-full transition-all ${idx === currentBanner ? 'bg-brand-yellow w-8' : 'bg-white/30 hover:bg-white/50'}`}
                    />
                  ))}
                </div>
              </div>

            {/* Dashboard Widgets */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 hover:shadow-md transition-all">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-brand-blue">
                    <Target size={24} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Leads Hoje</p>
                    <h3 className="text-2xl font-black text-brand-dark">127</h3>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full w-fit">
                  <TrendingUp size={12} /> +12% vs ontem
                </div>
              </div>

              <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 hover:shadow-md transition-all">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-yellow-50 rounded-2xl flex items-center justify-center text-brand-yellow">
                    <Zap size={24} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Conversão</p>
                    <h3 className="text-2xl font-black text-brand-dark">4.8%</h3>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full w-fit">
                  <TrendingUp size={12} /> +0.5% vs média
                </div>
              </div>

              <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 hover:shadow-md transition-all">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-500">
                    <Award size={24} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Meta Mensal</p>
                    <h3 className="text-2xl font-black text-brand-dark">85%</h3>
                  </div>
                </div>
                <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-purple-500 h-full w-[85%] rounded-full"></div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 hover:shadow-md transition-all">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-pink-50 rounded-2xl flex items-center justify-center text-pink-500">
                    <Users size={24} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Top Nicho</p>
                    <h3 className="text-xl font-black text-brand-dark">Padarias</h3>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400">
                  <MapPin size={12} /> Curitiba - PR
                </div>
              </div>
            </div>

            {/* Upcoming Appointments Widget */}
            <div className="bg-brand-dark rounded-[3rem] p-8 text-white shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-brand-blue/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
              <div className="relative z-10">
                <div className="flex justify-between items-center mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-brand-yellow rounded-2xl flex items-center justify-center text-brand-dark">
                      <Calendar size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-black uppercase tracking-tight">Próximos Compromissos</h3>
                      <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">Sua agenda de contatos para hoje e amanhã</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => { setActiveTab('leads'); setLeadViewMode('calendar'); }}
                    className="bg-white/10 hover:bg-white/20 px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all border border-white/10"
                  >
                    Ver Agenda Completa
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {history
                    .filter(l => l.scheduledAt && new Date(l.scheduledAt) >= new Date())
                    .sort((a, b) => new Date(a.scheduledAt!).getTime() - new Date(b.scheduledAt!).getTime())
                    .slice(0, 3)
                    .map(lead => (
                      <div key={lead.id} className="bg-white/5 border border-white/10 p-6 rounded-3xl hover:bg-white/10 transition-all group cursor-pointer" onClick={() => { setActiveTab('home'); setSearchState(s => ({...s, selectedBusiness: lead})); }}>
                        <div className="flex justify-between items-start mb-4">
                          <span className="bg-brand-yellow text-brand-dark text-[9px] font-black px-2 py-1 rounded-md uppercase">
                            {new Date(lead.scheduledAt!).toLocaleDateString([], { day: '2-digit', month: '2-digit' })}
                          </span>
                          <span className="text-brand-blue text-[11px] font-black flex items-center gap-1">
                            <Clock size={12} /> {new Date(lead.scheduledAt!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <h4 className="text-lg font-black text-white mb-1 group-hover:text-brand-yellow transition-colors">{lead.name}</h4>
                        <p className="text-[10px] text-gray-400 font-bold uppercase mb-4 flex items-center gap-1 overflow-hidden"><MapPin size={10} className="shrink-0" /> <span className="truncate">{formatAddressWithRedCep(lead.address)}</span></p>
                        <div className="pt-4 border-t border-white/10 flex justify-between items-center">
                          <span className="text-[9px] font-black uppercase text-gray-500">Ação: Follow-up</span>
                          <div className="flex gap-2">
                            <button className="w-8 h-8 bg-brand-blue text-white rounded-lg flex items-center justify-center hover:scale-110 transition-transform"><Phone size={14} /></button>
                            <button className="w-8 h-8 bg-green-500 text-white rounded-lg flex items-center justify-center hover:scale-110 transition-transform"><MessageSquare size={14} /></button>
                          </div>
                        </div>
                      </div>
                    ))}
                  {history.filter(l => l.scheduledAt && new Date(l.scheduledAt) >= new Date()).length === 0 && (
                    <div className="col-span-full py-12 text-center bg-white/5 rounded-3xl border border-dashed border-white/10">
                      <Calendar size={48} className="mx-auto mb-4 text-gray-600" />
                      <p className="text-gray-400 font-black uppercase text-xs tracking-widest">Nenhum compromisso agendado para os próximos dias.</p>
                      <button 
                        onClick={() => setActiveTab('leads')}
                        className="mt-4 text-brand-yellow text-[10px] font-black uppercase hover:underline"
                      >
                        Comece a agendar agora
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Search Bar */}
            <section className="bg-white p-8 md:p-12 rounded-[3rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.08)] border border-gray-100 relative overflow-hidden group/search">
              <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-brand-blue/5 to-purple-500/5 rounded-full blur-3xl -mr-48 -mt-48 pointer-events-none"></div>
              <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-brand-yellow/10 to-orange-500/5 rounded-full blur-3xl -ml-32 -mb-32 pointer-events-none"></div>
              
              <form onSubmit={handleSearch} className="flex flex-col xl:flex-row items-end justify-center gap-8 relative z-10">
                
                {/* Left Column: Search & Type */}
                <div className="w-full xl:w-[55%] space-y-8">
                  
                  {/* Search Input */}
                  <div className="relative">
                    <div className="flex justify-between items-center mb-3 ml-4">
                      <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em]">O que você busca?</label>
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full animate-pulse ${geminiStatus.status === 'IDLE' ? 'bg-green-500' : geminiStatus.status === 'BUSY' ? 'bg-brand-yellow' : 'bg-red-500'}`}></div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">
                          {geminiStatus.status === 'IDLE' ? 'API Pronta' : geminiStatus.status === 'BUSY' ? `Ocupado (${geminiStatus.user})` : `Resfriando (${geminiStatus.remainingCooldown}s)`}
                        </span>
                      </div>
                    </div>
                    <div className="relative group transition-all duration-300">
                      <div className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-blue transition-colors duration-300">
                        <Search size={24} />
                      </div>
                      <input 
                        type="text" 
                        placeholder={searchType === 'B2B' ? "Ex: Indústria Metalúrgica, Distribuidora..." : "Ex: Advogado Trabalhista, Dentista..."}
                        className="w-full h-[72px] pl-16 pr-6 bg-gray-50/50 hover:bg-gray-50 focus:bg-white rounded-3xl border-2 border-transparent focus:border-brand-blue/30 font-bold outline-none transition-all shadow-sm hover:shadow-md focus:shadow-xl text-lg text-gray-700 placeholder:text-gray-300" 
                        value={niche} 
                        onChange={e => setNiche(e.target.value)} 
                      />
                    </div>
                  </div>

                  {/* Search Type Selection */}
                  <div>
                    <label className="text-[11px] font-black text-gray-400 uppercase mb-3 block tracking-[0.2em] ml-4">Tipo de Prospecção</label>
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => setSearchType('B2B')}
                        className={`relative p-4 rounded-3xl border-2 transition-all duration-300 flex flex-col items-center justify-center gap-3 overflow-hidden group ${searchType === 'B2B' ? 'border-brand-blue bg-blue-50/50 text-brand-blue shadow-lg shadow-blue-100' : 'border-gray-100 bg-white text-gray-400 hover:border-gray-200 hover:bg-gray-50'}`}
                      >
                        <div className={`p-3 rounded-2xl transition-colors ${searchType === 'B2B' ? 'bg-brand-blue text-white' : 'bg-gray-100 text-gray-400 group-hover:bg-gray-200'}`}>
                          <Briefcase size={20} />
                        </div>
                        <div className="text-center">
                          <span className="block text-[11px] font-black uppercase tracking-widest mb-1">Empresas B2B</span>
                          <span className="block text-[9px] font-medium opacity-60">Indústrias e Serviços</span>
                        </div>
                        {searchType === 'B2B' && <div className="absolute inset-0 border-2 border-brand-blue rounded-3xl animate-pulse-slow opacity-20"></div>}
                      </button>

                      <button
                        type="button"
                        onClick={() => setSearchType('Liberal')}
                        className={`relative p-4 rounded-3xl border-2 transition-all duration-300 flex flex-col items-center justify-center gap-3 overflow-hidden group ${searchType === 'Liberal' ? 'border-brand-blue bg-blue-50/50 text-brand-blue shadow-lg shadow-blue-100' : 'border-gray-100 bg-white text-gray-400 hover:border-gray-200 hover:bg-gray-50'}`}
                      >
                        <div className={`p-3 rounded-2xl transition-colors ${searchType === 'Liberal' ? 'bg-brand-blue text-white' : 'bg-gray-100 text-gray-400 group-hover:bg-gray-200'}`}>
                          <UserPlus size={20} />
                        </div>
                        <div className="text-center">
                          <span className="block text-[11px] font-black uppercase tracking-widest mb-1">Prof. Liberais</span>
                          <span className="block text-[9px] font-medium opacity-60">Médicos, Advogados...</span>
                        </div>
                        {searchType === 'Liberal' && <div className="absolute inset-0 border-2 border-brand-blue rounded-3xl animate-pulse-slow opacity-20"></div>}
                      </button>
                    </div>
                  </div>
                </div>
                
                {/* Right Column: Filters & Action */}
                <div className="w-full xl:w-[45%] flex flex-col sm:flex-row xl:flex-col gap-6">
                  
                  <div className="flex gap-6 w-full">
                    <div className="flex-1">
                      <label className="text-[11px] font-black text-gray-400 uppercase mb-3 block tracking-[0.2em] ml-4">Raio (KM)</label>
                      <div className="relative group">
                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-brand-yellow group-hover:scale-110 transition-transform">
                          <Navigation size={18} />
                        </div>
                        <select 
                          className="w-full h-[60px] pl-12 bg-gray-50/50 hover:bg-gray-50 focus:bg-white rounded-3xl border-2 border-transparent focus:border-brand-blue/30 font-black outline-none cursor-pointer transition-all appearance-none text-gray-700 shadow-sm hover:shadow-md" 
                          value={radius} 
                          onChange={e => setRadius(parseInt(e.target.value))}
                        >
                          <option value="10">10 KM</option>
                          <option value="25">25 KM</option>
                          <option value="50">50 KM</option>
                          <option value="100">100 KM</option>
                          <option value="200">200 KM</option>
                        </select>
                        <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                          <ChevronDown size={16} />
                        </div>
                      </div>
                    </div>

                    <div className="flex-1">
                      <label className="text-[11px] font-black text-gray-400 uppercase mb-3 block tracking-[0.2em] ml-4">Quantidade</label>
                      <div className="relative group">
                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-brand-blue group-hover:scale-110 transition-transform">
                          <Target size={18} />
                        </div>
                        <select 
                          className="w-full h-[60px] pl-12 bg-gray-50/50 hover:bg-gray-50 focus:bg-white rounded-3xl border-2 border-transparent focus:border-brand-blue/30 font-black outline-none cursor-pointer transition-all appearance-none text-gray-700 shadow-sm hover:shadow-md" 
                          value={leadCount} 
                          onChange={e => setLeadCount(e.target.value)}
                        >
                          <option value="10">10 Leads</option>
                          <option value="20">20 Leads</option>
                          <option value="40">40 Leads</option>
                          <option value="100">100 Leads</option>
                          <option value="200">200 Leads</option>
                        </select>
                        <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                          <ChevronDown size={16} />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="w-full pt-2">
                    <button 
                      type="submit" 
                      disabled={searchState.loading} 
                      className="w-full h-[80px] bg-gradient-to-r from-brand-yellow to-yellow-400 text-brand-dark rounded-3xl font-black uppercase tracking-wider shadow-[0_20px_40px_-10px_rgba(250,204,21,0.4)] hover:shadow-[0_25px_50px_-10px_rgba(250,204,21,0.6)] hover:-translate-y-1 active:translate-y-0 active:shadow-md transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 text-lg group relative overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500 rounded-3xl"></div>
                      {searchState.loading ? (
                        <Zap className="animate-spin" size={28} />
                      ) : (
                        <>
                          Minerar Leads 
                          <Zap size={24} className="group-hover:rotate-12 transition-transform" />
                        </>
                      )}
                    </button>
                  </div>

                </div>
              </form>
              
              {searchState.results.length > 0 && (
                <div className="mt-10 pt-8 border-t border-gray-100 flex flex-wrap items-center justify-between gap-6 animate-fade-in">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                      <Thermometer size={14} /> Filtrar por Temperatura:
                    </span>
                    <div className="flex gap-2 p-1 bg-gray-50 rounded-2xl">
                      {(['TODOS', 'QUENTE', 'MORNO', 'FRIO'] as const).map(t => (
                        <button 
                          key={t}
                          onClick={() => setTempFilter(t)}
                          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${
                            tempFilter === t 
                              ? (t === 'TODOS' ? 'bg-brand-dark text-white shadow-md scale-105' :
                                 t === 'QUENTE' ? 'bg-red-500 text-white shadow-md shadow-red-200 scale-105' :
                                 t === 'MORNO' ? 'bg-orange-500 text-white shadow-md shadow-orange-200 scale-105' :
                                 'bg-blue-400 text-white shadow-md shadow-blue-200 scale-105')
                              : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button 
                    onClick={exportLeads}
                    className="flex items-center gap-2 px-6 py-3 bg-brand-blue text-white rounded-2xl text-[10px] font-black uppercase hover:bg-blue-600 transition-all shadow-md hover:shadow-lg"
                  >
                    <FileText size={16} /> Exportar CSV
                  </button>
                </div>
              )}

              <div className="mt-8 h-1 w-full bg-gray-100 rounded-full overflow-hidden relative">
                <div className={`absolute inset-0 bg-gradient-to-r from-brand-blue via-brand-yellow to-brand-blue w-[200%] ${searchState.loading ? 'animate-scanning' : 'opacity-0'}`}></div>
              </div>
            </section>

            {/* Intelligence Panel (Replaces Radar) */}
            {searchState.results.length > 0 && (
              <section className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-fade-in">
                <div className="md:col-span-1 bg-brand-dark rounded-[3rem] p-8 text-white flex flex-col justify-center items-center text-center border-b-8 border-brand-yellow shadow-xl">
                  <div className="w-16 h-16 bg-brand-yellow rounded-2xl flex items-center justify-center text-brand-dark mb-4 shadow-lg">
                    <Target size={32} />
                  </div>
                  <h3 className="text-3xl font-black">{searchState.results.length}</h3>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Leads Encontrados</p>
                </div>

                <div className="md:col-span-3 bg-white rounded-[3rem] p-8 border-2 border-blue-50 shadow-xl flex flex-col md:flex-row items-center gap-8">
                  <div className="flex-grow">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-green-100 text-green-600 rounded-lg">
                        <TrendingUp size={20} />
                      </div>
                      <h3 className="text-xl font-black uppercase tracking-tighter text-brand-dark">Oportunidades Quentes</h3>
                    </div>
                    <p className="text-gray-400 font-bold text-sm leading-relaxed">
                      Identificamos <span className="text-brand-blue">{searchState.results.filter(b => b.score === 'QUENTE').length} leads com alto potencial</span> de conversão imediata para o nicho de {niche}.
                    </p>
                  </div>
                  
                  <div className="flex gap-4">
                    {searchState.results.filter(b => b.score === 'QUENTE').slice(0, 2).map(biz => (
                      <div key={biz.id} onClick={() => handleSelectLead(biz)} className="w-32 h-32 rounded-3xl overflow-hidden relative cursor-pointer group border-2 border-transparent hover:border-brand-blue transition-all">
                        <img src={biz.imageUrl} className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform" alt="" />
                        <div className="absolute inset-0 bg-gradient-to-t from-brand-dark to-transparent"></div>
                        <div className="absolute bottom-2 left-2 right-2">
                          <p className="text-[8px] font-black text-white uppercase truncate">{biz.name}</p>
                          <div className="flex items-center gap-1">
                            <Flame size={8} className="text-red-500" />
                            <span className="text-[7px] font-black text-red-500">QUENTE</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              <div className={`${searchState.selectedBusiness ? 'lg:col-span-2' : 'lg:col-span-3'} space-y-8`}>
                <div className="bg-white rounded-[3rem] p-8 shadow-xl border-2 border-blue-50 min-h-[400px] animate-fade-in">
                  <div className="flex items-center justify-between mb-8 border-b border-gray-50 pb-6">
                    <div>
                      <h3 className="text-xl font-black uppercase tracking-tighter text-brand-dark flex items-center gap-3">
                        <div className="w-2 h-8 bg-brand-blue rounded-full"></div>
                        Resultados da Busca
                      </h3>
                      <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mt-1">
                        {filteredResults.length} leads encontrados para {niche} em {city}
                      </p>
                    </div>
                  </div>

                  {filteredResults.length > 0 ? (
                    <div className={`grid grid-cols-1 md:grid-cols-2 ${!searchState.selectedBusiness ? 'xl:grid-cols-3' : ''} gap-8`}>
                      {filteredResults.map(biz => {
                      const normName = (s?: string) => {
                        if (!s) return '';
                        return s.toLowerCase().trim()
                          .replace(/\s+(ltda|me|epp|sa|s\.a\.|s\.a|inc|corp|grupo|cia|cia\.|companhia|industria|comercio|servicos|consultoria|gestao|participacoes|holding)\.?$/i, '')
                          .replace(/\s+/g, ' ');
                      };
                      const normPhone = (s?: string) => s ? s.replace(/\D/g, '') : '';
                      
                      const bName = normName(biz.name);
                      const bPhone = normPhone(biz.phone);
                      
                      const existing = history.find(h => {
                        if (h.id === biz.id) return true;
                        const hName = normName(h.name);
                        const hPhone = normPhone(h.phone);
                        
                        if (bName && hName && bName === hName) return true;
                        if (bPhone && hPhone && bPhone === hPhone && bPhone.length > 8) return true;
                        return false;
                      });
                      
                      const isBlocked = existing && existing.contactedById !== user?.id;

                      return (
                        <div 
                          key={biz.id} 
                          onClick={() => handleSelectLead(biz)} 
                          className={`group bg-white rounded-[3.5rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.05)] hover:shadow-[0_40px_80px_rgba(0,0,0,0.1)] transition-all duration-500 cursor-pointer border-2 ${searchState.selectedBusiness?.id === biz.id ? 'border-brand-blue scale-[1.02]' : 'border-transparent hover:border-blue-100'} ${isBlocked ? 'opacity-60 grayscale-[0.5]' : ''}`}
                        >
                          <div className="relative h-56 overflow-hidden">
                            <img src={biz.imageUrl} alt={biz.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" referrerPolicy="no-referrer" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                            
                            {isBlocked && (
                              <div className="absolute inset-0 flex items-center justify-center bg-brand-dark/40 backdrop-blur-sm z-20">
                                <div className="bg-white/90 px-4 py-2 rounded-xl flex items-center gap-2 shadow-xl">
                                  <ShieldAlert className="text-red-600" size={16} />
                                  <span className="text-[10px] font-black text-red-600 uppercase">BLOQUEADO</span>
                                </div>
                              </div>
                            )}

                            {/* Social Icons Overlay */}
                            <div className="absolute top-6 right-6 flex flex-col gap-3">
                              {biz.gmb && (
                                <button onClick={(e) => { e.stopPropagation(); window.open(biz.gmb, '_blank'); }} className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center text-white hover:bg-brand-blue transition-colors border border-white/20">
                                  <MapIcon size={18} />
                                </button>
                              )}
                              {biz.instagram && (
                                <button onClick={(e) => { e.stopPropagation(); window.open(biz.instagram, '_blank'); }} className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center text-white hover:bg-pink-600 transition-colors border border-white/20">
                                  <Instagram size={18} />
                                </button>
                              )}
                              {biz.facebook && (
                                <button onClick={(e) => { e.stopPropagation(); window.open(biz.facebook, '_blank'); }} className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center text-white hover:bg-blue-600 transition-colors border border-white/20">
                                  <Facebook size={18} />
                                </button>
                              )}
                            </div>

                            <div className="absolute bottom-6 left-6 right-6 text-center">
                              <h3 className="font-black text-white uppercase text-xl leading-tight tracking-tighter drop-shadow-lg">{biz.name}</h3>
                              <p className="text-brand-yellow text-[10px] font-black uppercase tracking-widest mt-1">{biz.category}</p>
                            </div>
                          </div>

                          <div className="p-10 flex flex-col items-center text-center">
                            <div className="flex flex-col items-center gap-4 mb-8">
                              <div className="flex items-center gap-3 text-gray-500 bg-gray-50 px-6 py-2 rounded-full border border-gray-100">
                                <MapPin size={16} className="text-brand-blue" />
                                <span className="text-[12px] font-bold">{formatAddressWithRedCep(biz.address)}</span>
                              </div>
                              <div className="flex items-center gap-3 text-brand-blue bg-blue-50 px-6 py-2 rounded-full border border-blue-100">
                                <Phone size={16} className="text-brand-blue" />
                                <span className="text-[12px] font-black tracking-tight">{biz.phone}</span>
                              </div>
                            </div>

                            <div className="flex items-center justify-center gap-6 mb-8 w-full">
                              {biz.score && (
                                <div className={`flex items-center gap-2 px-5 py-2 rounded-full border-2 ${
                                  biz.score === 'QUENTE' ? 'bg-red-50 text-red-600 border-red-100' : 
                                  biz.score === 'MORNO' ? 'bg-orange-50 text-orange-600 border-orange-100' : 
                                  'bg-blue-50 text-blue-600 border-blue-100'
                                }`}>
                                  {biz.score === 'QUENTE' ? <Flame size={14} /> : biz.score === 'MORNO' ? <Thermometer size={14} /> : <Snowflake size={14} />}
                                  <span className="text-[11px] font-black uppercase tracking-wider">{biz.score}</span>
                                </div>
                              )}
                              {biz.distance && (
                                <div className="flex items-center gap-2 bg-brand-yellow text-brand-dark px-5 py-2 rounded-full shadow-md border-2 border-brand-yellow/20">
                                  <Navigation size={14} className="fill-brand-dark" />
                                  <span className="text-[11px] font-black">{biz.distance}</span>
                                </div>
                              )}
                            </div>

                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                if (!isBlocked) handleSaveLead(biz);
                              }}
                              className={`w-fit mx-auto px-10 py-5 rounded-[2rem] text-[13px] font-black uppercase tracking-[0.2em] shadow-lg hover:translate-y-[-3px] active:scale-95 transition-all flex items-center justify-center gap-3 ${isBlocked ? 'bg-gray-400 text-white cursor-not-allowed' : 'bg-brand-yellow text-brand-dark'}`}
                            >
                              {isBlocked ? 'Lead Bloqueado' : 'Salvar Meus Leads'} <CheckCircle2 size={20} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-32 bg-gradient-to-br from-blue-50/50 to-white rounded-[4rem] border-2 border-dashed border-blue-200 flex flex-col items-center justify-center shadow-inner relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-50/50 via-transparent to-transparent opacity-50"></div>
                    <div className="w-32 h-32 bg-blue-50 rounded-[3rem] flex items-center justify-center text-brand-blue mb-10 shadow-[inset_0_4px_10px_rgba(0,0,0,0.05)] relative z-10 group-hover:scale-110 transition-transform duration-500">
                       <Zap size={64} className="animate-pulse fill-brand-blue/20" />
                    </div>
                    <h2 className="text-brand-blue font-black text-5xl uppercase tracking-tighter relative z-10">FCW <span className="text-brand-yellow">MINERADOR</span></h2>
                    <p className="text-gray-400 font-bold max-w-md mt-6 px-8 leading-relaxed text-lg relative z-10 text-center">
                      A inteligência da FCW Distribuidora pronta para encontrar seus próximos clientes. <br />
                      <span className="text-brand-blue/60">Digite um nicho acima para começar sua prospecção.</span>
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Assistente Lateral Inteligente */}
              {searchState.selectedBusiness && (
                <div className="bg-brand-dark rounded-[3rem] p-8 text-white shadow-2xl h-fit sticky top-28 animate-slide-in border-t-8 border-brand-yellow">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="bg-brand-yellow p-2 rounded-xl text-brand-dark">
                      <Sparkles size={20} />
                    </div>
                    <div>
                      <h3 className="text-xl font-black uppercase tracking-tighter leading-none">{searchState.selectedBusiness.name}</h3>
                      <p className="text-brand-yellow text-[9px] font-black uppercase tracking-[0.2em] mt-1">Inteligência FCW Distribuidora</p>
                    </div>
                  </div>

                  {/* Save Button */}
                  {(!searchState.selectedBusiness.contactedById || searchState.selectedBusiness.contactedById !== user?.id) && (
                    <button 
                      onClick={() => handleSaveLead(searchState.selectedBusiness)}
                      className="w-full mb-6 bg-brand-yellow text-brand-dark py-4 rounded-2xl font-black text-[12px] uppercase shadow-xl hover:translate-y-[-2px] active:scale-95 transition-all flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 size={18} /> Salvar em Meus Leads
                    </button>
                  )}
                  
                  <div className="space-y-6">
                    {/* Horário e Objeções */}
                    <div className="grid grid-cols-1 gap-4">
                      <div className="p-4 bg-slate-800/80 rounded-2xl border border-slate-700 flex items-center gap-3">
                        <div className="bg-brand-blue/20 p-2 rounded-lg text-brand-blue">
                          <Clock size={16} />
                        </div>
                        <div>
                          <p className="text-[9px] font-black uppercase text-gray-500 tracking-widest">Melhor Horário</p>
                          <p className="text-[11px] font-bold text-white">{getOfferSuggestions(searchState.selectedBusiness.category).bestTime}</p>
                        </div>
                      </div>

                      <div className="p-5 bg-slate-800/80 rounded-[2rem] border border-slate-700">
                        <div className="flex items-center gap-2 mb-4">
                          <ShieldAlert size={16} className="text-brand-yellow" />
                          <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-300">Contornar Objeções</h4>
                        </div>
                        <div className="space-y-4">
                          {getOfferSuggestions(searchState.selectedBusiness.category).objections.map((obj, idx) => (
                            <div key={idx} className="space-y-1">
                              <p className="text-[10px] font-black text-brand-yellow uppercase">"{obj.q}"</p>
                              <div className="flex gap-2">
                                <Lightbulb size={10} className="text-green-400 shrink-0 mt-0.5" />
                                <p className="text-[11px] font-medium text-slate-300 leading-tight">{obj.a}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Sugestões de Produtos */}
                    <div className="p-5 bg-slate-800/80 rounded-[2rem] border border-slate-700">
                      <div className="flex items-center gap-2 mb-4">
                        <ShoppingCart size={16} className="text-brand-yellow" />
                        <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-300">O que oferecer?</h4>
                      </div>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {getOfferSuggestions(searchState.selectedBusiness.category).products.map((prod, idx) => (
                          <span key={idx} className="bg-white text-brand-blue border border-brand-blue/30 px-3 py-1.5 rounded-full text-[10px] font-bold">
                            {prod}
                          </span>
                        ))}
                      </div>
                      <div className="bg-slate-900/50 p-4 rounded-xl border-l-4 border-brand-yellow">
                        <p className="text-[11px] italic font-medium leading-relaxed text-slate-300">
                          "{getOfferSuggestions(searchState.selectedBusiness.category).hook}"
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between px-1">
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest flex items-center gap-2">
                          <ClipboardList size={12} /> Diário de Abordagem
                        </label>
                        <CheckCircle2 size={12} className="text-green-500" />
                      </div>
                      <textarea 
                        className="w-full bg-slate-800 border-none rounded-[1.5rem] p-5 text-[13px] font-medium h-32 outline-none focus:ring-2 ring-brand-blue resize-none shadow-inner text-slate-200"
                        placeholder="Quais detalhes você combinou? O cliente demonstrou interesse?"
                        value={searchState.selectedBusiness.notes}
                        onChange={(e) => handleUpdateNote(e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3">

                      <button 
                        onClick={generateSalesScript}
                        disabled={isGeneratingScript}
                        className="w-fit mx-auto bg-brand-yellow text-brand-dark px-8 py-4 rounded-2xl font-black text-[12px] uppercase shadow-xl hover:translate-y-[-2px] active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {isGeneratingScript ? <Zap size={18} className="animate-spin" /> : <Zap size={18} />}
                        {searchState.selectedBusiness.salesScript ? 'Regerar Script IA' : 'Gerar Script de Vendas'}
                      </button>
                      {searchState.selectedBusiness.salesScript && (
                        <div className="p-5 bg-slate-900/80 rounded-[2rem] border border-blue-500/30 animate-fade-in">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="text-[10px] font-black uppercase text-blue-400">Script Sugerido</h4>
                            <button 
                              onClick={() => {
                                navigator.clipboard.writeText(searchState.selectedBusiness?.salesScript || '');
                                alert('Copiado!');
                              }}
                              className="text-[9px] font-black text-white bg-blue-600 px-2 py-1 rounded-lg"
                            >
                              COPIAR
                            </button>
                          </div>
                          <p className="text-[12px] text-slate-300 leading-relaxed whitespace-pre-wrap italic">
                            {searchState.selectedBusiness.salesScript}
                          </p>
                        </div>
                      )}

                      <button 
                        onClick={() => window.open(`https://wa.me/${searchState.selectedBusiness?.whatsapp}`, '_blank')}
                        className="w-full bg-green-600 text-white py-4 rounded-2xl font-black text-[12px] uppercase shadow-xl hover:bg-green-700 active:scale-95 transition-all flex items-center justify-center gap-2"
                      >
                        <MessageSquare size={18} /> Iniciar WhatsApp
                      </button>
                      
                      <div className="flex items-center gap-2 p-4 bg-blue-600/10 rounded-2xl border border-blue-600/20">
                        <TrendingUp size={16} className="text-brand-blue" />
                        <p className="text-[10px] font-bold text-blue-400 uppercase">Alta probabilidade de conversão</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'competitors' && (
          <div className="space-y-8 animate-fade-in">
            <div className="bg-white p-10 rounded-[3rem] shadow-xl border-2 border-blue-50">
              <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-10">
                <div>
                  <h2 className="text-3xl font-black uppercase tracking-tighter text-brand-dark">Análise de Concorrência</h2>
                  <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mt-1">Monitoramento estratégico de mercado em tempo real</p>
                </div>
                <div className="flex items-center gap-4 w-full md:w-auto">
                  <div className="relative group w-full md:w-96">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-brand-blue group-focus-within:scale-110 transition-transform" size={20} />
                    <input 
                      type="text" 
                      placeholder="Digite o site ou nome do concorrente..." 
                      className="w-full p-4 pl-14 bg-gray-50 rounded-[2rem] border-2 border-transparent font-bold outline-none focus:border-brand-blue focus:bg-white transition-all shadow-inner text-sm" 
                    />
                  </div>
                  <button className="bg-brand-blue text-white p-4 rounded-[1.5rem] shadow-lg hover:translate-y-[-2px] active:scale-95 transition-all">
                    <Zap size={20} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Market Share Card */}
                <div className="bg-brand-dark p-8 rounded-[2.5rem] text-white relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-brand-blue/20 rounded-full blur-3xl -mr-10 -mt-10"></div>
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-6">
                      <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-md">
                        <Target size={24} className="text-brand-yellow" />
                      </div>
                      <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-[10px] font-black uppercase border border-green-500/30">+15% vs Mês Anterior</span>
                    </div>
                    <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-2">Market Share Estimado</p>
                    <h3 className="text-4xl font-black tracking-tighter mb-4">28.4%</h3>
                    <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                      <div className="bg-brand-yellow h-full w-[28.4%] rounded-full shadow-[0_0_15px_rgba(255,210,0,0.5)]"></div>
                    </div>
                  </div>
                </div>

                {/* Traffic Sources */}
                <div className="bg-white p-8 rounded-[2.5rem] border-2 border-gray-50 shadow-sm hover:shadow-md transition-all">
                  <div className="flex justify-between items-start mb-6">
                    <div className="bg-blue-50 p-3 rounded-2xl">
                      <Globe size={24} className="text-brand-blue" />
                    </div>
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Fontes de Tráfego</span>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-brand-blue"></div>
                        <span className="text-[11px] font-bold text-gray-600 uppercase">Orgânico</span>
                      </div>
                      <span className="text-[12px] font-black text-brand-dark">45%</span>
                    </div>
                    <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-brand-blue h-full w-[45%] rounded-full"></div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-brand-yellow"></div>
                        <span className="text-[11px] font-bold text-gray-600 uppercase">Pago (Ads)</span>
                      </div>
                      <span className="text-[12px] font-black text-brand-dark">32%</span>
                    </div>
                    <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-brand-yellow h-full w-[32%] rounded-full"></div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                        <span className="text-[11px] font-bold text-gray-600 uppercase">Social</span>
                      </div>
                      <span className="text-[12px] font-black text-brand-dark">23%</span>
                    </div>
                    <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-purple-500 h-full w-[23%] rounded-full"></div>
                    </div>
                  </div>
                </div>

                {/* Keyword Ranking */}
                <div className="bg-white p-8 rounded-[2.5rem] border-2 border-gray-50 shadow-sm hover:shadow-md transition-all">
                  <div className="flex justify-between items-start mb-6">
                    <div className="bg-orange-50 p-3 rounded-2xl">
                      <TrendingUp size={24} className="text-orange-500" />
                    </div>
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Palavras-chave Top</span>
                  </div>
                  <div className="space-y-3">
                    {[
                      { word: "distribuidora atacado", pos: 1, vol: "12k" },
                      { word: "fornecedor produtos", pos: 3, vol: "8.5k" },
                      { word: "comprar barato", pos: 5, vol: "5.2k" },
                    ].map((k, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer">
                        <span className="text-[11px] font-bold text-gray-600 uppercase">{k.word}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] font-black text-brand-blue bg-blue-100 px-2 py-1 rounded-lg">#{k.pos}</span>
                          <span className="text-[9px] font-bold text-gray-400">{k.vol}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Competitor List */}
              <div className="mt-10">
                <h3 className="text-xl font-black uppercase tracking-tighter mb-6 text-brand-dark">Principais Concorrentes Identificados</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 text-gray-400">
                      <tr>
                        <th className="p-4 text-[10px] font-black uppercase tracking-widest rounded-l-2xl">Concorrente</th>
                        <th className="p-4 text-[10px] font-black uppercase tracking-widest">Autoridade (DA)</th>
                        <th className="p-4 text-[10px] font-black uppercase tracking-widest">Tráfego Est.</th>
                        <th className="p-4 text-[10px] font-black uppercase tracking-widest">Ads Ativos</th>
                        <th className="p-4 text-[10px] font-black uppercase tracking-widest rounded-r-2xl text-center">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {[
                        { name: "Mega Atacado Ltda", da: 45, traffic: "125k", ads: 12, status: "Alto Risco" },
                        { name: "Distribuidora Nacional", da: 38, traffic: "89k", ads: 5, status: "Médio Risco" },
                        { name: "Global Supply Corp", da: 52, traffic: "210k", ads: 24, status: "Muito Alto" },
                        { name: "Local Varejo & Cia", da: 22, traffic: "15k", ads: 0, status: "Baixo Risco" },
                      ].map((comp, idx) => (
                        <tr key={idx} className="hover:bg-blue-50/30 transition-all group">
                          <td className="p-4 font-black text-brand-dark uppercase text-[12px] tracking-tight">{comp.name}</td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <div className="w-full bg-gray-200 h-1.5 w-16 rounded-full overflow-hidden">
                                <div className="bg-brand-blue h-full rounded-full" style={{ width: `${comp.da}%` }}></div>
                              </div>
                              <span className="text-[10px] font-bold text-gray-500">{comp.da}</span>
                            </div>
                          </td>
                          <td className="p-4 text-[11px] font-bold text-gray-600">{comp.traffic}</td>
                          <td className="p-4">
                            <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase ${comp.ads > 10 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                              {comp.ads} Anúncios
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <button className="text-brand-blue hover:bg-blue-50 p-2 rounded-xl transition-all">
                              <Search size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'leads' && (
          <div className="space-y-8 animate-fade-in relative">
            {/* Notifications */}
            {notifications.length > 0 && (
              <div className="fixed top-6 right-6 z-[100] space-y-3 w-full max-w-sm">
                {notifications.map(notif => (
                  <div key={notif.id} className="bg-brand-dark text-white p-4 rounded-2xl shadow-2xl border border-brand-yellow/30 animate-slide-in flex items-start gap-4">
                    <div className="bg-brand-yellow p-2 rounded-xl text-brand-dark">
                      <AlertCircle size={20} />
                    </div>
                    <div className="flex-1">
                      <p className="text-[11px] font-black uppercase text-brand-yellow mb-1">Lembrete de Agenda</p>
                      <p className="text-xs font-medium leading-relaxed">{notif.message}</p>
                      <div className="mt-3 flex gap-2">
                        <button 
                          onClick={() => { setActiveTab('home'); setSearchState(s => ({...s, selectedBusiness: notif.lead})); setNotifications(prev => prev.filter(n => n.id !== notif.id)); }}
                          className="bg-brand-blue text-white px-3 py-1 rounded-lg text-[10px] font-black uppercase"
                        >
                          Ver Lead
                        </button>
                        <button 
                          onClick={() => setNotifications(prev => prev.filter(n => n.id !== notif.id))}
                          className="text-gray-400 hover:text-white text-[10px] font-black uppercase"
                        >
                          Dispensar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Header & Controls */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-gradient-to-r from-blue-50/50 to-white p-6 rounded-[2rem] shadow-sm border border-blue-100">
              <div>
                <h2 className="text-2xl font-black uppercase tracking-tighter text-brand-dark flex items-center gap-2">
                  <Briefcase className="text-brand-blue" /> Gestão de Leads
                </h2>
                <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mt-1">Pipeline de Vendas e Agenda Inteligente</p>
              </div>
              
              <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
                {/* Date Filter */}
                <div className="relative w-full sm:w-48">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input 
                    type="date" 
                    className="w-full pl-10 pr-4 py-2 bg-gray-50 rounded-xl border border-gray-200 focus:border-brand-blue outline-none font-bold text-sm text-gray-600"
                    value={filterDate}
                    onChange={e => setFilterDate(e.target.value)}
                    title="Filtrar por data de salvamento"
                  />
                  {filterDate && (
                    <button 
                      onClick={() => setFilterDate('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand-blue"
                      title="Limpar filtro de data"
                    >
                      &times;
                    </button>
                  )}
                </div>

                {/* Search Bar */}
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input 
                    type="text" 
                    placeholder="Buscar nos meus leads..." 
                    className="w-full pl-10 pr-4 py-2 bg-gray-50 rounded-xl border border-gray-200 focus:border-brand-blue outline-none font-bold text-sm"
                    value={myLeadsSearch}
                    onChange={e => setMyLeadsSearch(e.target.value)}
                  />
                </div>

                {/* Export Buttons */}
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleExport('pdf')}
                    className="w-10 h-10 rounded-xl bg-red-500 text-white shadow-lg hover:scale-110 hover:shadow-red-500/30 transition-transform flex items-center justify-center border border-red-400 group"
                    title="Salvar em PDF"
                  >
                    <span className="text-[10px] font-black tracking-widest">PDF</span>
                  </button>
                  <button 
                    onClick={() => handleExport('word')}
                    className="w-10 h-10 rounded-xl bg-brand-blue text-white shadow-lg hover:scale-110 hover:shadow-blue-500/30 transition-transform flex items-center justify-center border border-blue-400 group"
                    title="Salvar em Word"
                  >
                    <span className="text-[10px] font-black tracking-widest">DOC</span>
                  </button>
                  <button 
                    onClick={() => handleExport('excel')}
                    className="w-10 h-10 rounded-xl bg-green-500 text-white shadow-lg hover:scale-110 hover:shadow-green-500/30 transition-transform flex items-center justify-center border border-green-400 group"
                    title="Salvar em Excel"
                  >
                    <span className="text-[10px] font-black tracking-widest">XLS</span>
                  </button>
                </div>

                <div className="flex bg-gray-100 p-1 rounded-xl">
                  <button 
                    onClick={() => setLeadViewMode('kanban')}
                    className={`p-2 rounded-lg transition-all ${leadViewMode === 'kanban' ? 'bg-brand-blue shadow-md text-white' : 'text-gray-400 hover:text-gray-600'}`}
                    title="Visualização Kanban"
                  >
                    <CheckSquare size={18} />
                  </button>
                  <button 
                    onClick={() => setLeadViewMode('list')}
                    className={`p-2 rounded-lg transition-all ${leadViewMode === 'list' ? 'bg-brand-yellow shadow-md text-brand-dark' : 'text-gray-400 hover:text-gray-600'}`}
                    title="Visualização Lista"
                  >
                    <MoreVertical size={18} />
                  </button>
                  <button 
                    onClick={() => setLeadViewMode('calendar')}
                    className={`p-2 rounded-lg transition-all ${leadViewMode === 'calendar' ? 'bg-purple-600 shadow-md text-white' : 'text-gray-400 hover:text-gray-600'}`}
                    title="Visualização Calendário"
                  >
                    <Calendar size={18} />
                  </button>
                </div>

                <button 
                  onClick={() => setCalculatorOpen(!calculatorOpen)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${calculatorOpen ? 'bg-brand-yellow text-brand-dark shadow-lg' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                >
                  <Calculator size={16} /> Calculadora ROI
                </button>
              </div>
            </div>

            {/* Calculator Widget */}
            {calculatorOpen && (
              <div className="bg-brand-dark text-white p-8 rounded-[2rem] shadow-2xl border border-white/10 animate-slide-in">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
                    <DollarSign className="text-brand-yellow" /> Simulador de Comissões
                  </h3>
                  <button onClick={() => setCalculatorOpen(false)} className="text-gray-400 hover:text-white"><Trash2 size={18} /></button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Ticket Médio (R$)</label>
                    <input 
                      type="number" 
                      className="w-full bg-white/10 border border-white/20 rounded-xl p-3 text-white font-bold outline-none focus:border-brand-yellow"
                      value={calcValues.ticket}
                      onChange={e => setCalcValues({...calcValues, ticket: Number(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Leads/Mês</label>
                    <input 
                      type="number" 
                      className="w-full bg-white/10 border border-white/20 rounded-xl p-3 text-white font-bold outline-none focus:border-brand-yellow"
                      value={calcValues.leads}
                      onChange={e => setCalcValues({...calcValues, leads: Number(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Conversão (%)</label>
                    <input 
                      type="number" 
                      className="w-full bg-white/10 border border-white/20 rounded-xl p-3 text-white font-bold outline-none focus:border-brand-yellow"
                      value={calcValues.conversion}
                      onChange={e => setCalcValues({...calcValues, conversion: Number(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Comissão (%)</label>
                    <input 
                      type="number" 
                      className="w-full bg-white/10 border border-white/20 rounded-xl p-3 text-white font-bold outline-none focus:border-brand-yellow"
                      value={calcValues.commission}
                      onChange={e => setCalcValues({...calcValues, commission: Number(e.target.value)})}
                    />
                  </div>
                </div>
                <div className="mt-6 pt-6 border-t border-white/10 grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-[9px] uppercase text-gray-400 tracking-widest">Vendas Estimadas</p>
                    <p className="text-2xl font-black text-white">{calculateROI().sales}</p>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase text-gray-400 tracking-widest">Faturamento</p>
                    <p className="text-2xl font-black text-brand-blue">R$ {calculateROI().revenue.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase text-gray-400 tracking-widest">Sua Comissão</p>
                    <p className="text-2xl font-black text-brand-yellow">R$ {calculateROI().comm.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Calendar View */}
            {leadViewMode === 'calendar' && (
              <div className="bg-gradient-to-br from-white to-purple-50/50 p-8 rounded-[3rem] shadow-xl border-2 border-purple-100">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
                    <Calendar className="text-brand-blue" /> Agenda de Contatos
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-brand-blue"></span>
                    <span className="text-[10px] font-black uppercase text-gray-400">Agendamentos</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
                  {/* Simple Calendar Grid for the current week */}
                  {Array.from({ length: 7 }).map((_, i) => {
                    const date = new Date();
                    date.setDate(date.getDate() + i);
                    const dateStr = date.toISOString().split('T')[0];
                    const dayLeads = history.filter(l => l.scheduledAt?.startsWith(dateStr));
                    
                    return (
                      <div key={i} className={`flex flex-col min-h-[200px] rounded-2xl border-2 ${i === 0 ? 'border-brand-blue bg-blue-50/30' : 'border-gray-50 bg-gray-50/30'}`}>
                        <div className={`p-3 text-center border-b-2 ${i === 0 ? 'border-brand-blue bg-brand-blue text-white' : 'border-gray-50 bg-white text-gray-400'}`}>
                          <p className="text-[9px] font-black uppercase tracking-widest">
                            {date.toLocaleDateString('pt-BR', { weekday: 'short' })}
                          </p>
                          <p className="text-lg font-black">{date.getDate()}</p>
                        </div>
                        <div className="p-2 space-y-2 flex-1">
                          {dayLeads.map(lead => (
                            <div 
                              key={lead.id} 
                              onClick={() => { setActiveTab('home'); setSearchState(s => ({...s, selectedBusiness: lead})); }}
                              className="bg-white p-2 rounded-xl shadow-sm border border-gray-100 cursor-pointer hover:border-brand-blue transition-all group"
                            >
                              <p className="text-[10px] font-black text-brand-dark truncate">{lead.name}</p>
                              <p className="text-[9px] text-brand-blue font-bold flex items-center gap-1 mt-1">
                                <Clock size={8} /> {new Date(lead.scheduledAt!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          ))}
                          {dayLeads.length === 0 && (
                            <div className="h-full flex items-center justify-center opacity-10">
                              <Calendar size={20} />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                <div className="mt-10">
                  <h4 className="text-sm font-black uppercase text-gray-400 mb-4 tracking-widest">Próximos Compromissos</h4>
                  <div className="space-y-3">
                    {history
                      .filter(l => l.scheduledAt && new Date(l.scheduledAt) >= new Date())
                      .sort((a, b) => new Date(a.scheduledAt!).getTime() - new Date(b.scheduledAt!).getTime())
                      .slice(0, 5)
                      .map(lead => (
                        <div key={lead.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:bg-white hover:shadow-md transition-all">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-brand-blue/10 text-brand-blue rounded-xl flex items-center justify-center font-black">
                              {new Date(lead.scheduledAt!).getDate()}
                            </div>
                            <div>
                              <p className="font-black text-brand-dark text-sm uppercase">{lead.name}</p>
                              <p className="text-[10px] text-gray-500 font-medium">{lead.scheduledNote || 'Sem observações'}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-black text-brand-blue">{new Date(lead.scheduledAt!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                            <p className="text-[9px] font-bold text-gray-400 uppercase">{new Date(lead.scheduledAt!).toLocaleDateString()}</p>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}

            {/* Kanban Board (Tabbed View) */}
            {leadViewMode === 'kanban' && (
              <div className="space-y-6">
                {/* Status Tabs */}
                <div className="flex flex-wrap gap-3 bg-gradient-to-r from-gray-50 to-gray-100/50 p-4 rounded-[2rem] shadow-sm border border-gray-100">
                  {[
                    { id: 'Novos', label: 'Novos Leads', color: 'blue', icon: Sparkles },
                    { id: 'Em Negociação', label: 'Em Negociação', color: 'yellow', icon: MessageSquare },
                    { id: 'Agendado', label: 'Agendados', color: 'purple', icon: Calendar },
                    { id: 'Fechado', label: 'Fechados', color: 'green', icon: CheckCircle2 }
                  ].map((status) => {
                    const Icon = status.icon;
                    const isActive = activeKanbanStatus === status.id;
                    const count = myWorkLeads.filter(l => {
                      const note = (l.notes || '').toUpperCase();
                      if (status.id === 'Agendado') return note.includes('AGENDADO');
                      if (status.id === 'Fechado') return note.includes('FECHADO');
                      if (status.id === 'Em Negociação') return note.length > 0 && !note.includes('AGENDADO') && !note.includes('FECHADO');
                      return note.length === 0;
                    }).length;

                    return (
                      <button
                        key={status.id}
                        onClick={() => setActiveKanbanStatus(status.id as any)}
                        className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-black uppercase text-[11px] transition-all relative overflow-hidden group ${
                          isActive 
                            ? status.color === 'blue' ? 'bg-brand-blue text-white shadow-lg shadow-blue-200' :
                              status.color === 'yellow' ? 'bg-brand-yellow text-brand-dark shadow-lg shadow-yellow-200' :
                              status.color === 'purple' ? 'bg-purple-600 text-white shadow-lg shadow-purple-200' :
                              'bg-green-600 text-white shadow-lg shadow-green-200'
                            : 'bg-gray-50 text-gray-400 hover:bg-gray-100'
                        }`}
                      >
                        <Icon size={16} className={isActive ? 'animate-bounce' : ''} />
                        {status.label}
                        <span className={`ml-2 px-2 py-0.5 rounded-lg text-[9px] ${isActive ? 'bg-white/20' : 'bg-gray-200 text-gray-500'}`}>
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Active Status Content */}
                <div className="bg-gradient-to-br from-white to-blue-50/30 rounded-[2.5rem] p-8 shadow-xl border-2 border-blue-50 min-h-[600px] animate-fade-in">
                  {(() => {
                    const status = [
                      { id: 'Novos', label: 'Novos Leads', color: 'blue' },
                      { id: 'Em Negociação', label: 'Em Negociação', color: 'yellow' },
                      { id: 'Agendado', label: 'Agendados', color: 'purple' },
                      { id: 'Fechado', label: 'Fechados', color: 'green' }
                    ].find(s => s.id === activeKanbanStatus)!;

                    const statusLeads = myWorkLeads.filter(l => {
                      const note = (l.notes || '').toUpperCase();
                      if (status.id === 'Agendado') return note.includes('AGENDADO');
                      if (status.id === 'Fechado') return note.includes('FECHADO');
                      if (status.id === 'Em Negociação') return note.length > 0 && !note.includes('AGENDADO') && !note.includes('FECHADO');
                      return note.length === 0;
                    });

                    return (
                      <div className="space-y-6">
                        <div className="flex justify-between items-center border-b border-gray-100 pb-6 mb-6">
                          <div>
                            <h3 className="text-xl font-black uppercase text-brand-dark flex items-center gap-3">
                              <div className={`w-3 h-3 rounded-full ${
                                status.color === 'blue' ? 'bg-blue-500' :
                                status.color === 'yellow' ? 'bg-yellow-400' :
                                status.color === 'purple' ? 'bg-purple-500' :
                                'bg-green-500'
                              }`} />
                              {status.label}
                            </h3>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Total de {statusLeads.length} leads nesta etapa</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                          {statusLeads.map(lead => (
                            <div key={lead.id} className={`p-6 rounded-[2rem] shadow-sm hover:shadow-xl transition-all group relative border ${
                              status.color === 'blue' ? 'bg-gradient-to-br from-white to-blue-50 border-blue-100 hover:border-brand-blue/30' :
                              status.color === 'yellow' ? 'bg-gradient-to-br from-white to-yellow-50 border-yellow-100 hover:border-brand-yellow/50' :
                              status.color === 'purple' ? 'bg-gradient-to-br from-white to-purple-50 border-purple-100 hover:border-purple-300' :
                              'bg-gradient-to-br from-white to-green-50 border-green-100 hover:border-green-300'
                            }`}>
                              <div className="flex justify-between items-start mb-4">
                                <span className={`text-[9px] font-black px-2 py-1 rounded-md uppercase tracking-wider ${
                                  status.color === 'blue' ? 'bg-blue-50 text-blue-600' :
                                  status.color === 'yellow' ? 'bg-yellow-50 text-yellow-700' :
                                  status.color === 'purple' ? 'bg-purple-50 text-purple-600' :
                                  'bg-green-50 text-green-600'
                                }`}>
                                  {lead.category}
                                </span>
                                <div className="flex gap-1">
                                  {lead.scheduledAt && (
                                    <button 
                                      onClick={(e) => handleUnschedule(lead)}
                                      className="p-1.5 rounded-lg bg-orange-50 text-orange-500 hover:bg-orange-100 transition-colors"
                                      title="Desmarcar Agendamento"
                                    >
                                      <Clock size={14} />
                                    </button>
                                  )}
                                  <button 
                                    onClick={(e) => handleDeleteLead(lead.id, e)}
                                    className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                                    title="Mover para Lixeira"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </div>
                              
                              <h4 className="font-black text-brand-dark text-sm leading-tight mb-2 group-hover:text-brand-blue transition-colors">{lead.name}</h4>
                              
                              <div className="space-y-1 mb-4">
                                <p className="text-[10px] text-gray-500 flex items-center gap-1.5">
                                  <MapPin size={12} className="text-gray-300" /> 
                                  <span className="truncate">{formatAddressWithRedCep(lead.address)}</span>
                                </p>
                                {lead.contactedAt && (
                                  <p className="text-[10px] text-blue-600 font-bold flex items-center gap-1.5 bg-blue-50 p-1.5 rounded-lg mt-2">
                                    <Calendar size={12} /> 
                                    Salvo em: {new Date(lead.savedAt || lead.contactedAt).toLocaleDateString()} às {new Date(lead.savedAt || lead.contactedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                  </p>
                                )}
                                {lead.scheduledAt && (
                                  <p className="text-[10px] text-purple-600 font-bold flex items-center gap-1.5 bg-purple-50 p-1.5 rounded-lg mt-2">
                                    <Clock size={12} /> 
                                    Agenda: {new Date(lead.scheduledAt).toLocaleDateString()} às {new Date(lead.scheduledAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                  </p>
                                )}
                              </div>
                              
                              <div className="flex gap-2 pt-3 border-t border-gray-50">
                                <button 
                                  onClick={() => setSelectedLeadForAgenda(lead)}
                                  className="flex-1 bg-brand-dark text-white py-2.5 rounded-xl text-[10px] font-black uppercase hover:bg-brand-blue transition-colors flex items-center justify-center gap-2 shadow-lg shadow-brand-dark/10"
                                >
                                  <Calendar size={14} /> Agendar
                                </button>
                                <button 
                                  onClick={() => { setActiveTab('home'); setSearchState(s => ({...s, selectedBusiness: lead})); }}
                                  className="bg-gray-100 text-gray-600 px-3 rounded-xl hover:bg-gray-200 transition-colors"
                                  title="Ver Detalhes"
                                >
                                  <Search size={16} />
                                </button>
                              </div>
                            </div>
                          ))}
                          {statusLeads.length === 0 && (
                            <div className="col-span-full text-center py-24 opacity-40 flex flex-col items-center gap-4">
                              <div className="bg-gray-100 p-6 rounded-full">
                                <Briefcase size={40} className="text-gray-300" />
                              </div>
                              <p className="text-xs font-black uppercase text-gray-400 tracking-widest">Nenhum Lead nesta etapa</p>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}

            {/* List View (Original Table) */}
            {leadViewMode === 'list' && (
              <div className="bg-white rounded-[2rem] overflow-hidden shadow-xl border-2 border-blue-50">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-brand-dark text-white">
                      <tr>
                        <th className="p-6 text-[10px] font-black uppercase tracking-widest">Empresa</th>
                        <th className="p-6 text-[10px] font-black uppercase tracking-widest">Contatos</th>
                        <th className="p-6 text-[10px] font-black uppercase tracking-widest">Status</th>
                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-center">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {paginatedLeads.map(lead => (
                        <tr key={lead.id} className="hover:bg-blue-50/20 transition-all">
                          <td className="p-6">
                            <p className="font-black text-brand-dark uppercase text-[13px] tracking-tighter">{lead.name}</p>
                            <span className="text-[9px] font-bold text-gray-400 uppercase">{lead.category}</span>
                          </td>
                          <td className="p-6">
                            <p className="text-[11px] font-black text-brand-blue">{lead.phone}</p>
                          </td>
                          <td className="p-6">
                            <span className="bg-blue-100 text-brand-blue px-2 py-1 rounded-md text-[9px] font-black uppercase">
                              {lead.notes?.includes('AGENDADO') ? 'Agendado' : lead.notes ? 'Em Negociação' : 'Novo'}
                            </span>
                            {lead.contactedAt && (
                              <div className="text-[9px] text-gray-400 font-bold mt-2 flex items-center gap-1">
                                <Calendar size={10} /> {new Date(lead.savedAt || lead.contactedAt).toLocaleDateString()} {new Date(lead.savedAt || lead.contactedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                              </div>
                            )}
                          </td>
                          <td className="p-6 text-center">
                            <button onClick={(e) => handleDeleteLead(lead.id, e)} className="text-red-400 hover:text-red-600"><Trash2 size={16} /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Agenda Modal */}
            {selectedLeadForAgenda && (
              <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-white w-full max-w-md rounded-[2rem] p-8 shadow-2xl animate-slide-in">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-black uppercase text-brand-dark">Agendar Contato</h3>
                    <button onClick={() => setSelectedLeadForAgenda(null)} className="text-gray-400 hover:text-red-500"><Trash2 size={20} className="rotate-45" /></button>
                  </div>
                  
                  <div className="bg-blue-50 p-4 rounded-2xl mb-6 flex items-center gap-4">
                    <div className="w-10 h-10 bg-brand-blue text-white rounded-full flex items-center justify-center font-black">
                      {selectedLeadForAgenda.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-black text-brand-dark text-sm">{selectedLeadForAgenda.name}</p>
                      <p className="text-[10px] text-gray-500 font-bold uppercase">Agendamento Automático</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-1 block">Data</label>
                      <input 
                        type="date" 
                        className="w-full bg-gray-50 p-4 rounded-xl font-bold text-brand-dark outline-none focus:ring-2 ring-brand-blue"
                        value={agendaDate}
                        onChange={e => setAgendaDate(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-1 block">Horário</label>
                      <input 
                        type="time" 
                        className="w-full bg-gray-50 p-4 rounded-xl font-bold text-brand-dark outline-none focus:ring-2 ring-brand-blue"
                        value={agendaTime}
                        onChange={e => setAgendaTime(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-1 block">Nota do Agendamento</label>
                      <textarea 
                        className="w-full bg-gray-50 p-4 rounded-xl font-medium text-sm outline-none focus:ring-2 ring-brand-blue resize-none h-24"
                        placeholder="Ex: Ligar para falar com gerente sobre proposta..."
                        value={agendaNote}
                        onChange={e => setAgendaNote(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="mt-8 flex gap-3">
                    <button 
                      onClick={() => setSelectedLeadForAgenda(null)}
                      className="flex-1 py-4 rounded-xl font-black text-[11px] uppercase text-gray-500 hover:bg-gray-100 transition-colors"
                    >
                      Cancelar
                    </button>
                    <button 
                      onClick={() => handleScheduleFollowUp(selectedLeadForAgenda)}
                      className="flex-1 bg-brand-blue text-white py-4 rounded-xl font-black text-[11px] uppercase shadow-lg hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                    >
                      <Clock size={16} /> Confirmar Agenda
                    </button>
                  </div>
                  
                  <p className="text-center mt-4 text-[9px] text-gray-400 font-bold uppercase">
                    <Mail size={10} className="inline mr-1" /> Um email de confirmação será enviado
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Create User Modal */}
        {showUserModal && ReactDOM.createPortal(
          <div className="fixed inset-0 z-[200] flex items-center justify-center bg-brand-dark/90 backdrop-blur-md animate-fade-in p-4">
            <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-4xl relative animate-slide-in overflow-hidden flex flex-col md:flex-row min-h-[500px]">
              <button 
                onClick={() => setShowUserModal(false)}
                className="absolute top-6 right-6 z-20 text-gray-400 hover:text-red-500 transition-colors bg-white/50 p-2 rounded-full backdrop-blur-sm"
              >
                <XCircle size={24} />
              </button>
              
              {/* Left Side: Branding */}
              <div className="md:w-1/2 bg-brand-dark p-12 flex flex-col justify-center items-center text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-brand-blue/20 rounded-full blur-3xl -mr-32 -mt-32"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-brand-yellow/10 rounded-full blur-3xl -ml-32 -mb-32"></div>
                
                <div className="relative z-10">
                  <div className="w-20 h-20 bg-brand-blue rounded-[2rem] mx-auto mb-6 flex items-center justify-center shadow-2xl border-4 border-white/10">
                    <UserPlus className="text-white" size={32} />
                  </div>
                  <h2 className="text-3xl font-black text-white tracking-tighter mb-2">NOVO <span className="text-brand-yellow">MEMBRO</span></h2>
                  <p className="text-gray-400 font-bold text-xs uppercase tracking-[0.2em] leading-relaxed max-w-[200px] mx-auto">
                    Expanda sua equipe de alta performance
                  </p>
                </div>
              </div>

              {/* Right Side: Form */}
              <div className="md:w-1/2 p-12 flex flex-col justify-center bg-white">
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="h-[2px] w-6 bg-brand-blue" />
                    <p className="text-[10px] font-black text-brand-blue uppercase tracking-[0.3em]">Cadastro Administrativo</p>
                  </div>
                  <h3 className="text-2xl font-black text-brand-dark uppercase tracking-tight">Dados do Usuário</h3>
                </div>

                <form onSubmit={handleCreateUser} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-gray-400 uppercase ml-4 tracking-widest">Nome Completo</label>
                    <input type="text" placeholder="Nome do Colaborador" className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent font-bold outline-none focus:border-brand-blue focus:bg-white transition-all text-sm" value={newUserForm.name} onChange={e => { setNewUserForm({...newUserForm, name: e.target.value}); setAuthError(''); }} required />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-gray-400 uppercase ml-4 tracking-widest">Usuário</label>
                      <input type="text" placeholder="usuario.sistema" className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent font-bold outline-none focus:border-brand-blue focus:bg-white transition-all text-sm" value={newUserForm.user} onChange={e => { setNewUserForm({...newUserForm, user: e.target.value}); setAuthError(''); }} required />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-gray-400 uppercase ml-4 tracking-widest">Função</label>
                      <div className="relative">
                        <select 
                          className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent font-bold outline-none focus:border-brand-blue focus:bg-white transition-all text-sm appearance-none"
                          value={newUserForm.role}
                          onChange={e => { setNewUserForm({...newUserForm, role: e.target.value}); setAuthError(''); }}
                        >
                          <option value="Vendedor">Vendedor</option>
                          <option value="Administrador">Administrador</option>
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                          <ChevronRight size={14} className="rotate-90" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-gray-400 uppercase ml-4 tracking-widest">E-mail</label>
                    <input type="email" placeholder="email@empresa.com" className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent font-bold outline-none focus:border-brand-blue focus:bg-white transition-all text-sm" value={newUserForm.email} onChange={e => { setNewUserForm({...newUserForm, email: e.target.value}); setAuthError(''); }} required />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-gray-400 uppercase ml-4 tracking-widest">Senha Inicial</label>
                    <input type="password" placeholder="••••••••" className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent font-bold outline-none focus:border-brand-blue focus:bg-white transition-all text-sm" value={newUserForm.pass} onChange={e => { setNewUserForm({...newUserForm, pass: e.target.value}); setAuthError(''); }} required />
                  </div>

                  {authError && <p className="text-red-500 text-xs font-bold text-center">{authError}</p>}

                  <button type="submit" disabled={isCreatingUser} className="w-full bg-brand-blue text-white py-4 rounded-2xl font-black text-sm uppercase shadow-lg hover:translate-y-[-2px] active:scale-95 transition-all mt-4 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                    {isCreatingUser ? 'Cadastrando...' : <><CheckCircle2 size={18} /> Confirmar Cadastro</>}
                  </button>
                </form>
              </div>
            </div>
          </div>,
          document.getElementById('modal-root')!
        )}

            {activeTab === 'reports' && (user?.role === 'Administrador' || user?.role === 'SuperAdmin') && (
              <div className="p-4 sm:p-6 lg:p-8 animate-fade-in space-y-8">
                <div className="bg-white p-10 rounded-[3rem] shadow-xl border-2 border-purple-50 flex justify-between items-center">
                  <div>
                    <h2 className="text-3xl font-black text-purple-600 uppercase tracking-tighter">Relatórios de Produtividade</h2>
                    <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mt-1">Análise detalhada por usuário - Desde 09/03/2026</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => {
                        const startDate = new Date('2026-03-09T00:00:00');
                        const reportData = users.map(u => {
                          const userLogs = logs.filter(l => l.userId === u.id && new Date(l.timestamp) >= startDate);
                          const userLeads = history.filter(h => h.contactedById === u.id && h.contactedAt && new Date(h.contactedAt) >= startDate);
                          return {
                            user: u.name,
                            role: u.role,
                            totalActionsSince0903: userLogs.length,
                            leadsSavedSince0903: userLeads.length,
                            lastActive: userLogs.length > 0 ? new Date(userLogs[0].timestamp).toLocaleString() : 'N/A',
                            details: userLogs.map(l => `[${new Date(l.timestamp).toLocaleString()}] ${l.action}: ${l.details}`).join('\n')
                          };
                        });
                        
                        const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `relatorio_acumulado_desde_0903_${new Date().toISOString().split('T')[0]}.json`;
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                        alert('Relatório acumulado salvo com sucesso!');
                      }}
                      className="px-5 py-2 bg-purple-600 text-white rounded-xl text-[10px] font-black uppercase hover:bg-purple-700 transition-colors flex items-center gap-2 shadow-lg shadow-purple-200"
                    >
                      <Save size={14} /> Salvar Relatório Completo
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  {users.map(u => {
                    const startDate = new Date('2026-03-09T00:00:00');
                    const userLogs = logs.filter(l => l.userId === u.id && new Date(l.timestamp) >= startDate);
                    const userLeads = history.filter(h => h.contactedById === u.id && h.contactedAt && new Date(h.contactedAt) >= startDate);
                    const lastActive = userLogs.length > 0 ? new Date(userLogs[0].timestamp) : null;

                    // Group leads by date
                    const leadsByDate: { [key: string]: Business[] } = {};
                    userLeads.forEach(lead => {
                      const date = new Date(lead.contactedAt!).toLocaleDateString();
                      if (!leadsByDate[date]) leadsByDate[date] = [];
                      leadsByDate[date].push(lead);
                    });

                    return (
                      <div key={u.id} className="bg-white p-8 rounded-[2.5rem] shadow-lg border border-gray-50 hover:shadow-xl transition-all">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                          <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-purple-200">
                              {u.name.charAt(0)}
                            </div>
                            <div>
                              <h3 className="text-xl font-black text-gray-800 uppercase tracking-tight">{u.name}</h3>
                              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{u.role}</p>
                            </div>
                          </div>
                          <div className="flex gap-4">
                            <div className="px-6 py-3 bg-blue-50 rounded-2xl border border-blue-100 text-center">
                              <p className="text-2xl font-black text-blue-600">{userLogs.length}</p>
                              <p className="text-[9px] font-bold text-blue-400 uppercase tracking-widest">Ações Totais</p>
                            </div>
                            <div className="px-6 py-3 bg-green-50 rounded-2xl border border-green-100 text-center">
                              <p className="text-2xl font-black text-green-600">{userLeads.length}</p>
                              <p className="text-[9px] font-bold text-green-400 uppercase tracking-widest">Leads Salvos</p>
                            </div>
                            <div className="px-6 py-3 bg-orange-50 rounded-2xl border border-orange-100 text-center">
                              <p className="text-lg font-black text-orange-600 mt-1">{lastActive ? lastActive.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}</p>
                              <p className="text-[9px] font-bold text-orange-400 uppercase tracking-widest">Última Ativ.</p>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                          {/* Leads Saved Section */}
                          <div className="bg-gray-50 rounded-3xl p-6 border border-gray-100">
                            <h4 className="text-sm font-black text-gray-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                              <Briefcase size={14} /> Leads Salvos (Desde 09/03)
                            </h4>
                            {userLeads.length === 0 ? (
                              <p className="text-xs text-gray-400 italic text-center py-4">Nenhum lead salvo desde 09/03.</p>
                            ) : (
                              <div className="space-y-6 max-h-[400px] overflow-y-auto pr-2">
                                {Object.keys(leadsByDate).sort((a, b) => new Date(b).getTime() - new Date(a).getTime()).map(date => (
                                  <div key={date} className="space-y-2">
                                    <p className="text-[10px] font-black text-purple-600 uppercase tracking-widest bg-purple-50 px-3 py-1 rounded-full inline-block">{date}</p>
                                    <div className="space-y-2">
                                      {leadsByDate[date].map(lead => (
                                        <div key={lead.id} className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm flex justify-between items-center">
                                          <div>
                                            <p className="text-xs font-bold text-gray-700">{lead.name}</p>
                                            <p className="text-[10px] text-gray-400">{lead.category}</p>
                                          </div>
                                          <span className="text-[10px] font-bold text-gray-300">{new Date(lead.savedAt || lead.contactedAt!).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Activity Log Section */}
                          <div className="bg-gray-50 rounded-3xl p-6 border border-gray-100">
                            <h4 className="text-sm font-black text-gray-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                              <Activity size={14} /> Histórico de Atividades
                            </h4>
                            {userLogs.length === 0 ? (
                              <p className="text-xs text-gray-400 italic text-center py-4">Nenhuma atividade registrada.</p>
                            ) : (
                              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                                {userLogs.slice(0, 50).map(log => (
                                  <div key={log.id} className="flex gap-3 items-start">
                                    <div className="min-w-[70px] text-[9px] font-bold text-gray-400 bg-white px-2 py-1 rounded-lg border border-gray-100 text-center leading-tight">
                                      {new Date(log.timestamp).toLocaleDateString()}<br/>
                                      {new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </div>
                                    <div>
                                      <p className="text-xs font-bold text-gray-700">{log.action}</p>
                                      <p className="text-[10px] text-gray-500 leading-tight">{log.details}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
        </div>

            {/* Manager Dashboard View */}
            {activeTab === 'dashboard' && (
              <div className="p-6 sm:p-8 lg:p-10 bg-[#0B1121] min-h-screen rounded-[3rem] text-slate-200 relative overflow-hidden shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] border-4 border-slate-900 animate-slide-in">
                {/* Background ambient lights */}
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                   <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-brand-blue/20 rounded-full blur-[120px]"></div>
                   <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-purple-600/20 rounded-full blur-[100px]"></div>
                   <div className="absolute top-[40%] left-[50%] w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[150px] -translate-x-1/2"></div>
                </div>

                <div className="max-w-7xl mx-auto relative z-10">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-12 gap-6">
                    <div className="flex flex-col">
                      <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-white flex items-center gap-4">
                        <div className="p-3 bg-white/10 rounded-2xl border border-white/10 backdrop-blur-md">
                          <LayoutDashboard className="text-brand-yellow" size={32} />
                        </div>
                        Centro de Controle
                      </h1>
                      <p className="text-slate-400 text-xs md:text-sm font-bold mt-3 uppercase tracking-[0.2em]">Painel Estratégico & Analytics</p>
                    </div>
                    <div className="bg-white/5 backdrop-blur-xl p-4 rounded-3xl border border-white/10 shadow-2xl flex items-center justify-center">
                      <img 
                        src="https://i.imgur.com/MAmYmNC.png" 
                        alt="FCW Leads" 
                        className="h-10 object-contain brightness-200 contrast-125" 
                        onError={(e) => e.currentTarget.src = 'https://placehold.co/120x40/black/0099D8?text=FCW+Leads'} 
                      />
                    </div>
                  </div>

                  {/* Dark Glassmorphic Stats Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    <div className="bg-white/[0.03] backdrop-blur-xl p-6 rounded-[2rem] shadow-2xl border border-white/10 hover:bg-white/[0.06] transition-all group relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-1 h-full bg-blue-500 shadow-[0_0_20px_blue]"></div>
                      <div className="flex items-center gap-5">
                        <div className="p-4 rounded-2xl bg-blue-500/20 text-blue-400 group-hover:scale-110 group-hover:bg-blue-500/30 transition-all border border-blue-500/30">
                          <Users size={28} />
                        </div>
                        <div>
                          <p className="text-3xl font-black text-white">{users.length}</p>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Operadores</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-white/[0.03] backdrop-blur-xl p-6 rounded-[2rem] shadow-2xl border border-white/10 hover:bg-white/[0.06] transition-all group relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500 shadow-[0_0_20px_#10b981]"></div>
                      <div className="flex items-center gap-5">
                        <div className="p-4 rounded-2xl bg-emerald-500/20 text-emerald-400 group-hover:scale-110 group-hover:bg-emerald-500/30 transition-all border border-emerald-500/30">
                          <Briefcase size={28} />
                        </div>
                        <div>
                          <p className="text-3xl font-black text-white">{history.length}</p>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Leads na Base</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-white/[0.03] backdrop-blur-xl p-6 rounded-[2rem] shadow-2xl border border-white/10 hover:bg-white/[0.06] transition-all group relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-1 h-full bg-yellow-500 shadow-[0_0_20px_#eab308]"></div>
                      <div className="flex items-center gap-5">
                        <div className="p-4 rounded-2xl bg-yellow-500/20 text-yellow-400 group-hover:scale-110 group-hover:bg-yellow-500/30 transition-all border border-yellow-500/30">
                           <CalendarCheck size={28} />
                        </div>
                        <div>
                          <p className="text-3xl font-black text-white">{history.filter(l => l.scheduledAt && new Date(l.scheduledAt) >= new Date()).length}</p>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Agendamentos</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-white/[0.03] backdrop-blur-xl p-6 rounded-[2rem] shadow-2xl border border-white/10 hover:bg-white/[0.06] transition-all group relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-1 h-full bg-purple-500 shadow-[0_0_20px_#a855f7]"></div>
                      <div className="flex items-center gap-5">
                        <div className="p-4 rounded-2xl bg-purple-500/20 text-purple-400 group-hover:scale-110 group-hover:bg-purple-500/30 transition-all border border-purple-500/30">
                           <CheckCircle2 size={28} />
                        </div>
                        <div>
                          <p className="text-3xl font-black text-white">{history.filter(l => (l.notes || '').toUpperCase().includes('FECHADO')).length}</p>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Fechamentos</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Team Performance & Recent Activity */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 bg-white/[0.02] backdrop-blur-xl p-8 rounded-[3rem] shadow-2xl border border-white/10 relative overflow-hidden group">
                      <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-blue-500/20 transition-colors duration-1000"></div>
                      <h2 className="text-lg font-black text-white uppercase tracking-widest mb-8 flex items-center gap-3">
                        <Trophy className="text-yellow-500"/> Ranking de Alta Performance
                      </h2>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                          <thead className="text-[10px] text-slate-500 uppercase tracking-[0.2em] border-b border-white/5">
                            <tr>
                              <th className="pb-4 pl-4 font-black">Especialista</th>
                              <th className="pb-4 text-center font-black">Prospecções</th>
                              <th className="pb-4 text-center font-black">PIPELINE</th>
                              <th className="pb-4 text-center font-black">Deals</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {users.sort((a,b) => {
                              const dealsA = history.filter(l => l.contactedById === a.id && (l.notes || '').toUpperCase().includes('FECHADO')).length;
                              const dealsB = history.filter(l => l.contactedById === b.id && (l.notes || '').toUpperCase().includes('FECHADO')).length;
                              return dealsB - dealsA;
                            }).map((u, index) => (
                              <tr key={u.id} className="hover:bg-white/5 transition-colors">
                                <td className="py-5 pl-4 font-bold text-white flex items-center gap-4">
                                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black shadow-lg ${
                                    index === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-yellow-950' :
                                    index === 1 ? 'bg-gradient-to-br from-slate-300 to-slate-500 text-slate-900' :
                                    index === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-700 text-orange-950' :
                                    'bg-slate-800 text-slate-400 border border-slate-700'
                                  }`}>
                                    {index + 1}º
                                  </div>
                                  <span className="truncate max-w-[150px]">{u.name}</span>
                                </td>
                                <td className="py-5 text-center font-black text-slate-300">{history.filter(l => l.contactedById === u.id).length}</td>
                                <td className="py-5 text-center font-black text-blue-400">{history.filter(l => l.contactedById === u.id && l.scheduledAt).length} <span className="text-[10px] text-slate-600">agend.</span></td>
                                <td className="py-5 text-center font-black text-emerald-400 text-lg">
                                  {history.filter(l => l.contactedById === u.id && (l.notes || '').toUpperCase().includes('FECHADO')).length}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="bg-white/[0.02] backdrop-blur-xl p-8 rounded-[3rem] shadow-2xl border border-white/10 relative overflow-hidden group">
                      <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-purple-500/20 transition-colors duration-1000"></div>
                      <h2 className="text-lg font-black text-white uppercase tracking-widest mb-8 flex items-center gap-3">
                        <Activity className="text-purple-400"/> Radar Operacional
                      </h2>
                      <div className="space-y-6 max-h-[400px] overflow-y-auto pr-4">
                        {logs.slice(0, 15).map(log => (
                          <div key={log.id} className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mt-1 flex-shrink-0 shadow-inner">
                              <UserIcon size={16} className="text-slate-400" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-200 leading-relaxed">{log.message}</p>
                              <p className="text-[9px] text-brand-blue font-black uppercase tracking-widest mt-1">
                                {new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • {new Date(log.timestamp).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        ))}
                        {logs.length === 0 && (
                           <div className="text-center py-10 opacity-50">
                             <Activity size={32} className="mx-auto text-slate-500 mb-3" />
                             <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Nenhuma atividade detectada</p>
                           </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'pricing' && (
              <div className="p-4 sm:p-6 lg:p-8 animate-fade-in">
                <div className="max-w-5xl mx-auto">
                  <div className="mb-12 text-center">
                    <div className="bg-green-100 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 text-green-600">
                      <ShoppingCart size={40} />
                    </div>
                    <h1 className="text-4xl font-black text-brand-dark uppercase tracking-tighter mb-4">Investimento e Custos</h1>
                    <p className="text-gray-500 font-bold text-lg max-w-2xl mx-auto">
                      Transparência total sobre o valor de desenvolvimento e operação de uma ferramenta de alta performance como o FCW Leads.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                    {/* MVP Card */}
                    <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border-2 border-gray-50 hover:border-brand-blue transition-all group">
                      <div className="flex justify-between items-start mb-6">
                        <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-600 group-hover:bg-brand-blue group-hover:text-white transition-colors">
                          <Package size={24} />
                        </div>
                        <span className="bg-gray-100 text-gray-500 text-[10px] font-black px-3 py-1 rounded-full uppercase">Básico</span>
                      </div>
                      <h3 className="text-xl font-black text-brand-dark uppercase mb-2">Versão MVP</h3>
                      <p className="text-gray-400 font-bold text-xs mb-6">Ideal para validação de mercado e uso individual.</p>
                      <div className="mb-8">
                        <span className="text-3xl font-black text-brand-dark">R$ 5k - 10k</span>
                      </div>
                      <ul className="space-y-3 mb-8">
                        <li className="flex items-center gap-2 text-xs font-bold text-gray-500">
                          <CheckCircle2 size={14} className="text-green-500" /> Busca via Google Maps
                        </li>
                        <li className="flex items-center gap-2 text-xs font-bold text-gray-500">
                          <CheckCircle2 size={14} className="text-green-500" /> Gestão de Leads Básica
                        </li>
                        <li className="flex items-center gap-2 text-xs font-bold text-gray-500">
                          <CheckCircle2 size={14} className="text-green-500" /> Integração Gemini IA
                        </li>
                      </ul>
                    </div>

                    {/* Professional Card */}
                    <div className="bg-brand-dark p-8 rounded-[2.5rem] shadow-2xl border-4 border-brand-blue relative transform md:scale-105 z-10">
                      <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-brand-blue text-white text-[10px] font-black px-6 py-2 rounded-full uppercase tracking-widest shadow-lg">
                        Mais Recomendado
                      </div>
                      <div className="flex justify-between items-start mb-6">
                        <div className="w-12 h-12 bg-brand-blue rounded-2xl flex items-center justify-center text-white">
                          <TrendingUp size={24} />
                        </div>
                        <span className="bg-brand-blue/20 text-brand-blue text-[10px] font-black px-3 py-1 rounded-full uppercase">Escalável</span>
                      </div>
                      <h3 className="text-xl font-black text-white uppercase mb-2">Profissional</h3>
                      <p className="text-gray-400 font-bold text-xs mb-6">Para equipes de vendas e empresas em crescimento.</p>
                      <div className="mb-8">
                        <span className="text-3xl font-black text-white">R$ 15k - 30k</span>
                      </div>
                      <ul className="space-y-3 mb-8">
                        <li className="flex items-center gap-2 text-xs font-bold text-gray-300">
                          <CheckCircle2 size={14} className="text-brand-blue" /> Multi-usuários e Cargos
                        </li>
                        <li className="flex items-center gap-2 text-xs font-bold text-gray-300">
                          <CheckCircle2 size={14} className="text-brand-blue" /> Dashboard de Performance
                        </li>
                        <li className="flex items-center gap-2 text-xs font-bold text-gray-300">
                          <CheckCircle2 size={14} className="text-brand-blue" /> Auditoria e Logs Reais
                        </li>
                        <li className="flex items-center gap-2 text-xs font-bold text-gray-300">
                          <CheckCircle2 size={14} className="text-brand-blue" /> IA Avançada e Scripts
                        </li>
                      </ul>
                    </div>

                    {/* Enterprise Card */}
                    <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border-2 border-gray-50 hover:border-brand-yellow transition-all group">
                      <div className="flex justify-between items-start mb-6">
                        <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-600 group-hover:bg-brand-yellow group-hover:text-brand-dark transition-colors">
                          <Globe size={24} />
                        </div>
                        <span className="bg-gray-100 text-gray-500 text-[10px] font-black px-3 py-1 rounded-full uppercase">Custom</span>
                      </div>
                      <h3 className="text-xl font-black text-brand-dark uppercase mb-2">Enterprise</h3>
                      <p className="text-gray-400 font-bold text-xs mb-6">Soluções sob medida para grandes operações.</p>
                      <div className="mb-8">
                        <span className="text-3xl font-black text-brand-dark">Sob Consulta</span>
                      </div>
                      <ul className="space-y-3 mb-8">
                        <li className="flex items-center gap-2 text-xs font-bold text-gray-500">
                          <CheckCircle2 size={14} className="text-brand-yellow" /> Integração com ERP/CRM
                        </li>
                        <li className="flex items-center gap-2 text-xs font-bold text-gray-500">
                          <CheckCircle2 size={14} className="text-brand-yellow" /> Servidores Dedicados
                        </li>
                        <li className="flex items-center gap-2 text-xs font-bold text-gray-500">
                          <CheckCircle2 size={14} className="text-brand-yellow" /> Suporte 24/7 VIP
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* Operational Costs Section */}
                  <div className="bg-white rounded-[3rem] p-10 shadow-xl border border-gray-50 mb-16">
                    <h2 className="text-2xl font-black text-brand-dark uppercase tracking-tighter mb-8 flex items-center gap-3">
                      <Thermometer className="text-brand-blue" /> Custos Operacionais Mensais
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                      <div className="space-y-6">
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                          <div>
                            <p className="text-xs font-black text-brand-dark uppercase">Hospedagem & Banco de Dados</p>
                            <p className="text-[10px] text-gray-400 font-bold">Cloud (AWS/GCP/Vercel)</p>
                          </div>
                          <span className="font-black text-brand-blue">R$ 150 - 500</span>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                          <div>
                            <p className="text-xs font-black text-brand-dark uppercase">APIs de Inteligência Artificial</p>
                            <p className="text-[10px] text-gray-400 font-bold">Gemini / OpenAI (Por uso)</p>
                          </div>
                          <span className="font-black text-brand-blue">R$ 50 - 1.000+</span>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                          <div>
                            <p className="text-xs font-black text-brand-dark uppercase">Google Maps API</p>
                            <p className="text-[10px] text-gray-400 font-bold">Geocoding & Places</p>
                          </div>
                          <span className="font-black text-brand-blue">R$ 100 - 800</span>
                        </div>
                      </div>
                      <div className="bg-brand-blue/5 p-8 rounded-3xl border border-brand-blue/10">
                        <h4 className="text-sm font-black text-brand-blue uppercase mb-4">Nota Importante</h4>
                        <p className="text-gray-500 text-xs font-bold leading-relaxed mb-4">
                          Os valores de desenvolvimento são pagos uma única vez. Já os custos operacionais são recorrentes e dependem diretamente do volume de uso da plataforma (quantidade de buscas e interações com a IA).
                        </p>
                        <div className="flex items-center gap-2 text-brand-dark font-black text-xs uppercase">
                          <Zap size={16} className="text-brand-yellow fill-brand-yellow" /> ROI Estimado: 2 a 4 meses
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="text-center">
                    <button 
                      onClick={() => {
                        const msg = encodeURIComponent("Olá Josué, vi os custos da aplicação FCW Leads e gostaria de solicitar um orçamento personalizado.");
                        window.open(`https://wa.me/5541991770940?text=${msg}`, '_blank');
                      }}
                      className="bg-brand-yellow text-brand-dark px-12 py-5 rounded-2xl font-black uppercase text-sm shadow-xl hover:translate-y-[-5px] transition-all active:scale-95 flex items-center justify-center gap-3 mx-auto"
                    >
                      Solicitar Orçamento Personalizado <MessageSquare size={20} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'guide' && (
              <div className="p-4 sm:p-6 lg:p-8 animate-fade-in">
                <div className="max-w-5xl mx-auto">
                  <div className="mb-12 text-center">
                    <div className="bg-brand-blue/10 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 text-brand-blue">
                      <BookOpen size={40} />
                    </div>
                    <h1 className="text-4xl font-black text-brand-dark uppercase tracking-tighter mb-4">Guia do Usuário FCW Leads</h1>
                    <p className="text-gray-500 font-bold text-lg max-w-2xl mx-auto">
                      Domine a ferramenta definitiva para prospecção inteligente e impulsione suas vendas com a FCW Distribuidora.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
                    <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-50 hover:shadow-2xl transition-all group">
                      <div className="w-14 h-14 bg-brand-blue rounded-2xl flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform">
                        <Search size={28} />
                      </div>
                      <h3 className="text-xl font-black text-brand-dark uppercase mb-4">1. Explorar Mercado</h3>
                      <p className="text-gray-400 font-bold text-sm leading-relaxed">
                        Utilize a aba <span className="text-brand-blue">Explorar</span> para encontrar novos negócios em tempo real. Digite o nicho (ex: Restaurantes) e a cidade. O sistema utiliza IA para filtrar os melhores leads para você.
                      </p>
                    </div>

                    <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-50 hover:shadow-2xl transition-all group">
                      <div className="w-14 h-14 bg-brand-yellow rounded-2xl flex items-center justify-center text-brand-dark mb-6 group-hover:scale-110 transition-transform">
                        <Briefcase size={28} />
                      </div>
                      <h3 className="text-xl font-black text-brand-dark uppercase mb-4">2. Gestão de Leads</h3>
                      <p className="text-gray-400 font-bold text-sm leading-relaxed">
                        Salve os leads interessantes para sua base. Na aba <span className="text-brand-blue">Meus Leads</span>, você pode organizar seu funil de vendas, agendar retornos e registrar históricos de contato.
                      </p>
                    </div>

                    <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-50 hover:shadow-2xl transition-all group">
                      <div className="w-14 h-14 bg-purple-600 rounded-2xl flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform">
                        <Sparkles size={28} />
                      </div>
                      <h3 className="text-xl font-black text-brand-dark uppercase mb-4">3. Inteligência Artificial</h3>
                      <p className="text-gray-400 font-bold text-sm leading-relaxed">
                        Ao selecionar um lead, nossa IA gera automaticamente <span className="text-brand-blue">Scripts de Vendas</span> personalizados e sugestões de produtos do catálogo FCW que mais fazem sentido para aquele cliente.
                      </p>
                    </div>

                    <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-50 hover:shadow-2xl transition-all group">
                      <div className="w-14 h-14 bg-brand-dark rounded-2xl flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform">
                        <Radar size={28} />
                      </div>
                      <h3 className="text-xl font-black text-brand-dark uppercase mb-4">4. Concorrência</h3>
                      <p className="text-gray-400 font-bold text-sm leading-relaxed">
                        Analise quem são os concorrentes do seu lead. Isso ajuda você a oferecer soluções que o destaquem no mercado, tornando sua oferta irresistível.
                      </p>
                    </div>
                  </div>

                  {/* Advantages vs Disadvantages Section */}
                  <div className="mb-16">
                    <h2 className="text-2xl font-black text-brand-dark uppercase tracking-tighter mb-8 text-center">
                      O Poder da Decisão: Com vs. <span className="text-red-600">X</span> FCW Leads
                    </h2>
                    <div className="space-y-4 max-w-3xl mx-auto">
                      {/* Without Tool */}
                      <div className={`bg-red-50 rounded-[2rem] border-2 border-red-100 overflow-hidden transition-all duration-500 ${openAccordion === 'without' ? 'shadow-xl' : 'hover:bg-red-100/50'}`}>
                        <button 
                          onClick={() => setOpenAccordion(openAccordion === 'without' ? null : 'without')}
                          className="w-full p-6 flex items-center justify-between text-left"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-red-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                              <XCircle size={24} />
                            </div>
                            <div>
                              <h3 className="text-red-600 font-black uppercase tracking-widest text-sm">Sem a Ferramenta</h3>
                              <p className="text-red-900/50 text-[10px] font-bold uppercase mt-1">Os riscos da prospecção manual</p>
                            </div>
                          </div>
                          {openAccordion === 'without' ? <ChevronUp size={20} className="text-red-400" /> : <ChevronDown size={20} className="text-red-400" />}
                        </button>
                        
                        <div className={`transition-all duration-500 ease-in-out ${openAccordion === 'without' ? 'max-h-[500px] opacity-100 p-6 pt-0' : 'max-h-0 opacity-0'}`}>
                          <ul className="space-y-4 bg-white/50 rounded-3xl p-6 border border-red-100/50">
                            <li className="flex items-start gap-3">
                              <div className="mt-1 text-red-400"><AlertCircle size={14} /></div>
                              <p className="text-red-900/70 text-xs font-bold leading-relaxed">Prospecção manual lenta e cansativa, perdendo horas no Google.</p>
                            </li>
                            <li className="flex items-start gap-3">
                              <div className="mt-1 text-red-400"><AlertCircle size={14} /></div>
                              <p className="text-red-900/70 text-xs font-bold leading-relaxed">Falta de dados de contato atualizados (Instagram/WhatsApp).</p>
                            </li>
                            <li className="flex items-start gap-3">
                              <div className="mt-1 text-red-400"><AlertCircle size={14} /></div>
                              <p className="text-red-900/70 text-xs font-bold leading-relaxed">Scripts de vendas genéricos que não convertem e afastam clientes.</p>
                            </li>
                            <li className="flex items-start gap-3">
                              <div className="mt-1 text-red-400"><AlertCircle size={14} /></div>
                              <p className="text-red-900/70 text-xs font-bold leading-relaxed">Desorganização total: leads perdidos em papéis ou planilhas soltas.</p>
                            </li>
                          </ul>
                        </div>
                      </div>

                      {/* With Tool */}
                      <div className={`bg-green-50 rounded-[2rem] border-2 border-green-100 overflow-hidden transition-all duration-500 ${openAccordion === 'with' ? 'shadow-xl' : 'hover:bg-green-100/50'}`}>
                        <button 
                          onClick={() => setOpenAccordion(openAccordion === 'with' ? null : 'with')}
                          className="w-full p-6 flex items-center justify-between text-left"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-green-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                              <CheckCircle2 size={24} />
                            </div>
                            <div>
                              <h3 className="text-green-600 font-black uppercase tracking-widest text-sm">Com FCW Leads</h3>
                              <p className="text-green-900/50 text-[10px] font-bold uppercase mt-1">Alta performance e inteligência</p>
                            </div>
                          </div>
                          {openAccordion === 'with' ? <ChevronUp size={20} className="text-green-400" /> : <ChevronDown size={20} className="text-green-400" />}
                        </button>

                        <div className={`transition-all duration-500 ease-in-out ${openAccordion === 'with' ? 'max-h-[500px] opacity-100 p-6 pt-0' : 'max-h-0 opacity-0'}`}>
                          <ul className="space-y-4 bg-white/50 rounded-3xl p-6 border border-green-100/50">
                            <li className="flex items-start gap-3">
                              <div className="mt-1 text-green-500"><Zap size={14} className="fill-green-500" /></div>
                              <p className="text-green-900/70 text-xs font-bold leading-relaxed">Encontre centenas de leads qualificados em segundos com filtros de IA.</p>
                            </li>
                            <li className="flex items-start gap-3">
                              <div className="mt-1 text-green-500"><CheckCircle2 size={14} /></div>
                              <p className="text-green-900/70 text-xs font-bold leading-relaxed">Acesso direto ao WhatsApp e redes sociais para contato imediato.</p>
                            </li>
                            <li className="flex items-start gap-3">
                              <div className="mt-1 text-green-500"><Sparkles size={14} /></div>
                              <p className="text-green-900/70 text-xs font-bold leading-relaxed">Scripts personalizados gerados por IA baseados no perfil do cliente.</p>
                            </li>
                            <li className="flex items-start gap-3">
                              <div className="mt-1 text-green-500"><LayoutDashboard size={14} /></div>
                              <p className="text-green-900/70 text-xs font-bold leading-relaxed">Funil de vendas organizado com agendamentos e histórico completo.</p>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* WhatsApp Policy Section */}
                  <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-50 mb-16">
                    <h2 className="text-2xl font-black text-brand-dark uppercase tracking-tighter mb-8 text-center">
                      Políticas e Boas Práticas do WhatsApp
                    </h2>
                    <div className="space-y-6 text-gray-600 font-bold text-sm leading-relaxed">
                      <div>
                        <h4 className="font-black text-brand-blue uppercase mb-2">Mensagens e Comunicação</h4>
                        <p>É proibido enviar mensagens não solicitadas (SPAM). O WhatsApp é focado em suporte e conversas autorizadas.</p>
                      </div>
                      <div>
                        <h4 className="font-black text-brand-blue uppercase mb-2">Uso de Dados</h4>
                        <p>Dados de clientes obtidos no WhatsApp só podem ser usados para suporte na conversa, sendo vedado compartilhar informações com terceiros.</p>
                      </div>
                      <div>
                        <h4 className="font-black text-brand-blue uppercase mb-2">Segurança da Conta</h4>
                        <p>A empresa é totalmente responsável pela segurança de sua conta, incluindo a proteção contra acessos não autorizados.</p>
                      </div>
                      <div>
                        <h4 className="font-black text-brand-blue uppercase mb-2">Banimento</h4>
                        <p>Violar as políticas comerciais ou de mensagens pode resultar na remoção imediata do acesso ao serviço. (Consulte WhatsApp.com)</p>
                      </div>
                      
                      <div className="border-t border-gray-100 pt-6 mt-6">
                        <h4 className="font-black text-brand-dark uppercase mb-4">Diferença de Uso (App vs. API)</h4>
                        <ul className="list-disc pl-5 space-y-2">
                          <li><strong>App WhatsApp Business:</strong> Ideal para pequenos negócios, gratuito, permite uso de conta pessoal/CPF, incluindo em campanhas políticas, desde que sigam as regras.</li>
                          <li><strong>WhatsApp Business API:</strong> Voltado para grandes empresas, pago por mensagem, não permite uso de IAs generativas de terceiros (como ChatGPT) e possui restrições mais rigorosas em política. (Consulte Z-API)</li>
                        </ul>
                      </div>

                      <div className="border-t border-gray-100 pt-6 mt-6">
                        <h4 className="font-black text-red-600 uppercase mb-4">O que evitar para não ser banido:</h4>
                        <ul className="list-disc pl-5 space-y-2 text-red-700">
                          <li><strong>Envio em massa (Spam):</strong> Denúncias de usuários resultam em bloqueio rápido.</li>
                          <li><strong>Solicitar dados sensíveis:</strong> Proibido pedir número de cartão de crédito, senhas ou dados bancários no chat.</li>
                          <li><strong>Uso de plataformas não oficiais:</strong> Utilizar automações não aprovadas pela Meta.</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="bg-brand-dark rounded-[3rem] p-10 md:p-16 text-center relative overflow-hidden shadow-2xl">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-brand-blue/20 rounded-full blur-3xl -mr-32 -mt-32"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-brand-yellow/10 rounded-full blur-3xl -ml-32 -mb-32"></div>
                    
                    <div className="relative z-10">
                      <h2 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tighter mb-8">
                        Por que o FCW Leads é <span className="text-brand-yellow">Incrível?</span>
                      </h2>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-brand-yellow">
                            <Zap size={16} className="fill-brand-yellow" />
                            <span className="font-black uppercase text-xs tracking-widest">Velocidade</span>
                          </div>
                          <p className="text-gray-300 text-sm font-bold">Encontre e contate dezenas de clientes em minutos, não horas.</p>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-brand-blue">
                            <Target size={16} className="fill-brand-blue" />
                            <span className="font-black uppercase text-xs tracking-widest">Precisão</span>
                          </div>
                          <p className="text-gray-300 text-sm font-bold">Dados reais do Google Maps e Instagram para prospecção cirúrgica.</p>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-green-500">
                            <TrendingUp size={16} />
                            <span className="font-black uppercase text-xs tracking-widest">Conversão</span>
                          </div>
                          <p className="text-gray-300 text-sm font-bold">Scripts persuasivos que quebram objeções antes mesmo delas surgirem.</p>
                        </div>
                      </div>

                      <button 
                        onClick={() => setActiveTab('home')}
                        className="mt-12 bg-white text-brand-dark px-12 py-5 rounded-2xl font-black uppercase text-sm shadow-xl hover:bg-brand-yellow transition-all active:scale-95"
                      >
                        Começar a Prospectar Agora
                      </button>
                    </div>
                  </div>

                  <div className="mt-16 border-t border-gray-100 pt-8 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                      <img src="https://i.imgur.com/MAmYmNC.png" alt="Logo" className="h-8 object-contain" />
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">© 2026 FCW Leads CRM - Todos os direitos reservados Desenvolvido Por Josue Santana</p>
                    </div>
                    <div className="flex gap-4">
                      <button className="text-[10px] font-black text-brand-blue uppercase hover:underline">Suporte Técnico</button>
                      <button className="text-[10px] font-black text-brand-blue uppercase hover:underline">Termos de Uso</button>
                    </div>
                  </div>
                </div>
              </div>
            )}
      </main>

      {/* Absence Panel Modal */}
      {showAbsencePanel && (
        <div className="fixed inset-0 bg-brand-dark/60 backdrop-blur-lg flex items-center justify-center z-[200] animate-fade-in">
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-lg text-center p-10 m-4 relative border-4 border-brand-yellow">
            <button onClick={() => setShowAbsencePanel(false)} className="absolute top-6 right-6 text-gray-300 hover:text-brand-dark transition-colors">
              <XCircle size={24} />
            </button>

            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-brand-blue to-purple-600 flex items-center justify-center text-white font-black text-3xl mx-auto mb-4 shadow-lg">
              {user?.name.charAt(0)}
            </div>
            <h2 className="text-2xl font-black text-brand-dark uppercase tracking-tighter">Painel de Ausência</h2>
            <p className="text-gray-400 font-bold mb-8">{user?.name}</p>

            <div className="space-y-4 text-left">
              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Data</label>
                    <input 
                      type="date" 
                      value={absenceDetails.date}
                      onChange={e => setAbsenceDetails({...absenceDetails, date: e.target.value})}
                      className="w-full p-4 mt-2 bg-gray-50 border-2 border-gray-100 rounded-2xl font-bold text-brand-dark focus:outline-none focus:ring-2 focus:ring-brand-blue"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Hora</label>
                    <input 
                      type="time" 
                      value={absenceDetails.time}
                      onChange={e => setAbsenceDetails({...absenceDetails, time: e.target.value})}
                      className="w-full p-4 mt-2 bg-gray-50 border-2 border-gray-100 rounded-2xl font-bold text-brand-dark focus:outline-none focus:ring-2 focus:ring-brand-blue"
                    />
                  </div>
                </div>
              
              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Motivo</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-2">
                  {['Vendas', 'Balcão', 'Almoço', 'Café', 'Outro'].map(reason => (
                    <button 
                      key={reason}
                      onClick={() => setAbsenceDetails({...absenceDetails, reason})}
                      className={`p-4 rounded-2xl font-black text-xs uppercase transition-all border-2 ${absenceDetails.reason === reason ? 'bg-brand-blue text-white border-transparent shadow-lg' : 'bg-gray-50 text-gray-500 hover:bg-gray-100 border-gray-100'}`}>
                      {reason}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Descrição (Opcional)</label>
                <textarea 
                  value={absenceDetails.description}
                  onChange={e => setAbsenceDetails({...absenceDetails, description: e.target.value})}
                  placeholder="Ex: Visita ao cliente XYZ..."
                  className="w-full p-4 mt-2 bg-gray-50 border-2 border-gray-100 rounded-2xl font-bold text-brand-dark h-20 resize-none focus:outline-none focus:ring-2 focus:ring-brand-blue"
                />
              </div>
            </div>

            <button 
              onClick={handleSaveAbsence}
              className="w-full mt-8 bg-brand-yellow text-brand-dark py-5 rounded-2xl font-black text-sm uppercase shadow-xl hover:translate-y-[-3px] active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <CheckCircle2 size={18} /> Salvar Registro
            </button>
          </div>
        </div>
      )}
      
      <style>{`
        @keyframes slide-in {
          from { opacity: 0; transform: translateX(50px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-slide-in {
          animation: slide-in 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-fade-in {
          animation: opacity 0.5s ease-in forwards;
        }
      `}</style>
      {/* AI Assistant Floating Button */}
      <div className="fixed bottom-8 right-8 z-[100] flex flex-col items-end gap-4">
        {isChatOpen && (
          <div className="w-[90vw] md:w-[800px] bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 overflow-hidden flex flex-col md:flex-row animate-slide-in mb-4 h-[600px]">
            {/* Left Column: AI Assistant */}
            <div className="flex-1 flex flex-col border-r border-gray-100">
              <div className="bg-brand-dark p-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-brand-blue rounded-xl flex items-center justify-center text-white shadow-lg">
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <h3 className="text-white font-black uppercase text-xs tracking-widest">Assistente IA</h3>
                    <p className="text-brand-blue text-[9px] font-bold uppercase tracking-widest">FCW Leads Expert</p>
                  </div>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
                {chatMessages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-4 rounded-2xl text-xs font-bold leading-relaxed shadow-sm ${
                      msg.role === 'user' 
                        ? 'bg-brand-blue text-white rounded-tr-none' 
                        : 'bg-white text-brand-dark border border-gray-100 rounded-tl-none'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-gray-100 p-4 rounded-2xl rounded-tl-none shadow-sm">
                      <div className="flex gap-1">
                        <div className="w-1.5 h-1.5 bg-brand-blue rounded-full animate-bounce"></div>
                        <div className="w-1.5 h-1.5 bg-brand-blue rounded-full animate-bounce [animation-delay:0.2s]"></div>
                        <div className="w-1.5 h-1.5 bg-brand-blue rounded-full animate-bounce [animation-delay:0.4s]"></div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-gray-100 flex gap-2">
                <input 
                  type="text" 
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  placeholder="Pergunte algo à IA..."
                  className="flex-1 bg-gray-50 border-2 border-transparent focus:border-brand-blue rounded-xl px-4 py-2 text-xs font-bold outline-none transition-all"
                />
                <button 
                  type="submit"
                  disabled={isTyping || !chatInput.trim()}
                  className="bg-brand-blue text-white p-2 rounded-xl hover:bg-blue-700 transition-all disabled:opacity-50 disabled:grayscale"
                >
                  <Send size={18} />
                </button>
              </form>
            </div>

            {/* Right Column: Team Chat */}
            <div className="flex-1 flex flex-col bg-white">
              <div className="bg-brand-blue p-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-brand-blue shadow-lg">
                    <Users size={20} />
                  </div>
                  <div>
                    <h3 className="text-white font-black uppercase text-xs tracking-widest">Chat da Equipe</h3>
                    <p className="text-white/70 text-[9px] font-bold uppercase tracking-widest">
                      {onlineUsers.length} Online
                    </p>
                  </div>
                </div>
                <button onClick={() => setIsChatOpen(false)} className="text-white/50 hover:text-white transition-colors">
                  <XCircle size={20} />
                </button>
              </div>

              {/* Online Users List */}
              <div className="px-6 py-3 border-b border-gray-100 bg-gray-50 flex gap-2 overflow-x-auto scrollbar-hide">
                {allUsers.map(u => {
                  const isOnline = onlineUsers.some(ou => ou.userId === u.id);
                  return (
                    <div key={u.id} className="flex flex-col items-center gap-1 shrink-0">
                      <div className={`relative w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black text-white shadow-sm ${
                        u.role === 'SuperAdmin' ? 'bg-brand-yellow' : 'bg-brand-blue'
                      }`}>
                        {u.name.substring(0, 2).toUpperCase()}
                        <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${
                          isOnline ? 'bg-green-500' : 'bg-red-500'
                        }`} />
                      </div>
                      <span className="text-[8px] font-bold text-gray-500 truncate w-10 text-center">{u.name.split(' ')[0]}</span>
                    </div>
                  );
                })}
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-white">
                {teamMessages.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-30">
                    <MessageSquare size={48} className="mb-4" />
                    <p className="text-xs font-black uppercase tracking-widest">Nenhuma mensagem ainda</p>
                  </div>
                )}
                {teamMessages.map((msg, idx) => (
                  <div key={idx} className={`flex flex-col ${msg.senderId === user?.id ? 'items-end' : 'items-start'}`}>
                    <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1 ml-1 mr-1">
                      {msg.senderName} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <div className={`max-w-[85%] p-4 rounded-2xl text-xs font-bold leading-relaxed shadow-sm ${
                      msg.senderId === user?.id 
                        ? 'bg-brand-yellow text-brand-dark rounded-tr-none' 
                        : 'bg-gray-100 text-brand-dark rounded-tl-none'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                <div ref={teamChatEndRef} />
              </div>

              <form onSubmit={handleSendTeamMessage} className="p-4 bg-white border-t border-gray-100 flex gap-2">
                <input 
                  type="text" 
                  value={teamChatInput}
                  onChange={e => setTeamChatInput(e.target.value)}
                  placeholder="Mensagem para equipe..."
                  className="flex-1 bg-gray-50 border-2 border-transparent focus:border-brand-blue rounded-xl px-4 py-2 text-xs font-bold outline-none transition-all"
                />
                <button 
                  type="submit"
                  disabled={!teamChatInput.trim()}
                  className="bg-brand-yellow text-brand-dark p-2 rounded-xl hover:bg-yellow-500 transition-all disabled:opacity-50 disabled:grayscale"
                >
                  <Send size={18} />
                </button>
              </form>
            </div>
          </div>
        )}
        
        <button 
          onClick={() => setIsChatOpen(!isChatOpen)}
          className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-2xl transition-all duration-500 group ${
            isChatOpen ? 'bg-brand-dark text-white rotate-90' : 'bg-brand-blue text-white hover:scale-110 hover:rotate-12'
          }`}
        >
          {isChatOpen ? <XCircle size={28} /> : <Sparkles size={28} className="group-hover:animate-pulse" />}
          {!isChatOpen && (
            <div className="absolute right-20 bg-brand-dark text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-xl">
              Precisa de ajuda?
            </div>
          )}
        </button>

        {confirmationModal.isOpen && (
          <ConfirmationModal 
            title={confirmationModal.title}
            message={confirmationModal.message}
            onConfirm={confirmationModal.onConfirm}
            onCancel={() => setConfirmationModal(prev => ({ ...prev, isOpen: false }))}
          />
        )}
      </div>
    </div>
  );
};

export default App;
