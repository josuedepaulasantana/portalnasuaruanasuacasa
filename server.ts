import express from "express";
import { createClient } from "@supabase/supabase-js";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { createServer } from "http";
import { Server } from "socket.io";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Local DB Fallback
const isProd = process.env.NODE_ENV === "production";
const DB_FILE = isProd ? path.join('/tmp', 'local_db.json') : path.join(__dirname, 'local_db.json');
const INITIAL_DB_FILE = path.join(__dirname, 'local_db.json');
let localDb = { users: [], leads: [], logs: [] };

try {
  if (isProd && !fs.existsSync(DB_FILE) && fs.existsSync(INITIAL_DB_FILE)) {
    console.log("[DB] Copiando banco inicial para /tmp");
    fs.copyFileSync(INITIAL_DB_FILE, DB_FILE);
  }

  if (fs.existsSync(DB_FILE)) {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    localDb = JSON.parse(data);
    console.log("[DB] Banco local carregado com sucesso");
  } else {
    console.log("[DB] Criando novo banco local");
  }

  // Ensure default users if empty
  if (!localDb.users || localDb.users.length === 0) {
    const defaultUsers = [
      {
        id: "super-admin-01",
        name: "Administrador",
        username: "admin",
        email: "josuedepaulasantana2@gmail.com",
        password: bcrypt.hashSync("admin", 10),
        role: "SuperAdmin"
      },
      {
        id: "e9263c2f-4ed3-4a5e-974a-837e3627fcbe",
        name: "Josué",
        username: "josue",
        email: "josuedepaulasantana2@gmail.com",
        password: bcrypt.hashSync("admin", 10),
        role: "SuperAdmin"
      }
    ];
    localDb.users = defaultUsers as any;
    fs.writeFileSync(DB_FILE, JSON.stringify(localDb, null, 2));
    console.log("[DB] Usuários padrão inicializados");
  }
} catch (e) {
  console.error("[DB] Erro ao carregar/inicializar banco local:", e);
}

const saveLocalDb = () => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(localDb, null, 2));
  } catch (e) {
    console.error("Erro ao salvar banco local:", e);
  }
};

// Supabase Configuration
const getValidUrl = (url?: string, fallback?: string) => {
  if (!url || url.trim() === '' || !url.startsWith('http')) return fallback || '';
  return url;
};

const SUPABASE_URL = getValidUrl(process.env.SUPABASE_URL, "");
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY && process.env.SUPABASE_ANON_KEY.trim() !== '' 
  ? process.env.SUPABASE_ANON_KEY 
  : "";

let useSupabase = SUPABASE_URL !== "" && SUPABASE_ANON_KEY !== "";
let supabase = useSupabase ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

// Function to handle Supabase errors and toggle usage
const handleSupabaseError = (err: any) => {
  const errorStr = String(err).toLowerCase();
  if (errorStr.includes('enotfound') || errorStr.includes('fetch failed') || errorStr.includes('getaddrinfo')) {
    if (useSupabase) {
      console.error("[SUPABASE] Erro crítico de conexão detectado. Desativando Supabase e usando banco local.");
      console.error("[SUPABASE] Detalhes:", err);
      useSupabase = false;
      supabase = null;
    }
    return true;
  }
  return false;
};

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  app.use(express.json());
  const PORT = 3000;

  // Real-time Chat & Presence
  const onlineUsers = new Map<string, { userId: string, name: string, socketId: string }>();

  io.on("connection", (socket) => {
    console.log("[SOCKET] Novo cliente conectado:", socket.id);

    socket.on("user:join", (userData: { userId: string, name: string }) => {
      onlineUsers.set(socket.id, { ...userData, socketId: socket.id });
      console.log(`[SOCKET] Usuário ${userData.name} entrou. Total online: ${onlineUsers.size}`);
      io.emit("users:online", Array.from(onlineUsers.values()));
    });

    socket.on("chat:message", (message: { senderId: string, senderName: string, text: string, timestamp: string }) => {
      console.log(`[SOCKET] Mensagem de ${message.senderName}: ${message.text}`);
      io.emit("chat:message", message);
    });

    socket.on("disconnect", () => {
      const user = onlineUsers.get(socket.id);
      if (user) {
        onlineUsers.delete(socket.id);
        console.log(`[SOCKET] Usuário ${user.name} saiu. Total online: ${onlineUsers.size}`);
        io.emit("users:online", Array.from(onlineUsers.values()));
      }
    });
  });

  // Auth Routes
  app.post("/api/auth/register", async (req, res) => {
    const { name, username, email, password, role } = req.body;
    const normalizedUsername = username.toLowerCase();
    const normalizedEmail = email.toLowerCase();

    console.log(`[REGISTER] Tentativa de registro para: ${normalizedUsername} (${normalizedEmail})`);
    
    try {
      const id = crypto.randomUUID();
      const hashedPassword = bcrypt.hashSync(password, 10);

      let success = false;
      if (useSupabase && supabase) {
        try {
          // Check if user exists
          const { data: existingUsers, error: searchError } = await supabase
            .from('users')
            .select('*')
            .or(`username.eq.${normalizedUsername},email.eq.${normalizedEmail}`);

          if (searchError) throw searchError;

          if (existingUsers && existingUsers.length > 0) {
            console.log(`[REGISTER] Falha: Usuário ou email já existe: ${normalizedUsername} / ${normalizedEmail}`);
            return res.status(409).json({ error: "Nome de usuário ou email já cadastrado." });
          }

          const { error: insertError } = await supabase
            .from('users')
            .insert([
              { id, name, username: normalizedUsername, email: normalizedEmail, password: hashedPassword, role: role || "Vendedor" }
            ]);

          if (insertError) throw insertError;
          success = true;
        } catch (supabaseError) {
          handleSupabaseError(supabaseError);
          console.warn("[REGISTER] Supabase falhou, tentando banco local.");
        }
      }

      if (!success) {
        const exists = localDb.users.find((u: any) => u.username === normalizedUsername || u.email === normalizedEmail);
        if (exists) {
          return res.status(409).json({ error: "Nome de usuário ou email já cadastrado." });
        }
        localDb.users.push({
          id, name, username: normalizedUsername, email: normalizedEmail, password: hashedPassword, role: role || "Vendedor"
        } as never);
        saveLocalDb();
      }

      console.log(`[REGISTER] Sucesso: Usuário criado com ID ${id}`);
      res.json({ status: "ok", user: { id, name, username: normalizedUsername, email: normalizedEmail, role: role || "Vendedor" } });
    } catch (error) {
      console.error("[REGISTER] Erro no servidor:", error);
      res.status(500).json({ error: `Ocorreu um erro no servidor: ${(error as Error).message}` });
    }
  });

  app.get("/api/users", async (req, res) => {
    try {
      if (useSupabase && supabase) {
        try {
          const { data: users, error } = await supabase
            .from('users')
            .select('id, name, username, email, role');
          
          if (error) throw error;
          return res.json(users);
        } catch (error) {
          handleSupabaseError(error);
          return res.json(localDb.users.map((u: any) => ({ id: u.id, name: u.name, username: u.username, email: u.email, role: u.role })));
        }
      } else {
        return res.json(localDb.users.map((u: any) => ({ id: u.id, name: u.name, username: u.username, email: u.email, role: u.role })));
      }
    } catch (error) {
      res.json(localDb.users.map((u: any) => ({ id: u.id, name: u.name, username: u.username, email: u.email, role: u.role })));
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { username, password } = req.body;
    const normalizedLogin = username.toLowerCase();
    console.log(`[LOGIN] Tentativa de login para: ${normalizedLogin}`);
    
    try {
      let user = null;

      if (useSupabase && supabase) {
        try {
          const { data: users, error } = await supabase
            .from('users')
            .select('*')
            .or(`username.eq.${normalizedLogin},email.eq.${normalizedLogin}`);

          if (error) throw error;
          user = users && users.length > 0 ? users[0] : null;
        } catch (supabaseError) {
          handleSupabaseError(supabaseError);
          console.warn("[LOGIN] Supabase falhou, tentando banco local.");
          user = localDb.users.find((u: any) => u.username === normalizedLogin || u.email === normalizedLogin);
        }
      } else {
        user = localDb.users.find((u: any) => u.username === normalizedLogin || u.email === normalizedLogin);
      }
      
      if (!user) {
        console.log(`[LOGIN] Falha: Usuário não encontrado: ${normalizedLogin}`);
        return res.status(401).json({ error: "Usuário não encontrado." });
      }

      if (bcrypt.compareSync(password, user.password)) {
        console.log(`[LOGIN] Sucesso para: ${user.username}`);
        const { password: _, ...userWithoutPassword } = user;
        res.json({ status: "ok", user: userWithoutPassword });
      } else {
        console.log(`[LOGIN] Falha: Senha incorreta para: ${user.username}`);
        res.status(401).json({ error: "Senha incorreta." });
      }
    } catch (error) {
      console.error("[LOGIN] Erro no servidor:", error);
      res.status(500).json({ error: `Erro interno no servidor: ${(error as Error).message}` });
    }
  });

  app.post("/api/auth/reset-password", async (req, res) => {
    const { email } = req.body;
    const normalizedEmail = email.toLowerCase();
    console.log(`[RESET] Solicitação de reset para: ${normalizedEmail}`);

    try {
      let user = null;
      if (useSupabase && supabase) {
        try {
          const { data: users, error: searchError } = await supabase
            .from('users')
            .select('*')
            .eq('email', normalizedEmail);

          if (searchError) throw searchError;
          user = users && users.length > 0 ? users[0] : null;
        } catch (supabaseError) {
          handleSupabaseError(supabaseError);
          console.warn("[RESET] Supabase falhou na busca, tentando banco local.");
          user = localDb.users.find((u: any) => u.email === normalizedEmail);
        }
      } else {
        user = localDb.users.find((u: any) => u.email === normalizedEmail);
      }

      if (!user) {
        console.log(`[RESET] Email não encontrado: ${normalizedEmail}`);
        return res.status(404).json({ error: "E-mail não encontrado no sistema." });
      }

      // 2. Gerar nova senha de 6 números
      const newPassword = Math.floor(100000 + Math.random() * 900000).toString();
      const hashedPassword = bcrypt.hashSync(newPassword, 10);

      let updatedInSupabase = false;
      if (useSupabase && supabase) {
        try {
          // 3. Atualizar no banco
          const { error: updateError } = await supabase
            .from('users')
            .update({ password: hashedPassword })
            .eq('id', user.id);

          if (updateError) throw updateError;
          updatedInSupabase = true;
        } catch (supabaseError) {
          handleSupabaseError(supabaseError);
          console.warn("[RESET] Supabase falhou na atualização, tentando banco local.");
        }
      }
      
      if (!updatedInSupabase) {
        const userIndex = localDb.users.findIndex((u: any) => u.id === user.id);
        if (userIndex >= 0) {
          (localDb.users[userIndex] as any).password = hashedPassword;
          saveLocalDb();
        } else {
          // Se não encontrou no index mas achou o user acima, pode ser que localDb.users esteja dessincronizado
          // ou o user veio do Supabase mas vamos salvar localmente agora para não perder o acesso
          localDb.users.push({...user, password: hashedPassword} as never);
          saveLocalDb();
        }
      }

      // 4. Simular envio de email (Log no console)
      console.log("==================================================");
      console.log(`[EMAIL SIMULADO] Para: ${normalizedEmail}`);
      console.log(`[EMAIL SIMULADO] Assunto: Recuperação de Senha`);
      console.log(`[EMAIL SIMULADO] Sua nova senha é: ${newPassword}`);
      console.log("==================================================");

      // DEMONSTRAÇÃO: Retornando a senha na mensagem para o usuário ver
      res.json({ status: "ok", message: `SUCESSO! Sua nova senha temporária é: ${newPassword}` });

    } catch (error) {
      console.error("[RESET] Erro ao resetar senha:", error);
      res.status(500).json({ error: "Erro ao processar solicitação." });
    }
  });

  // API Lock State
  let apiState = {
    status: 'IDLE' as 'IDLE' | 'BUSY' | 'COOLDOWN',
    user: '',
    cooldownEnds: 0
  };

  app.get("/api/gemini-status", (req, res) => {
    const now = Date.now();
    if (apiState.status === 'COOLDOWN' && now > apiState.cooldownEnds) {
      apiState.status = 'IDLE';
      apiState.user = '';
      apiState.cooldownEnds = 0;
    }
    
    res.json({
      ...apiState,
      remainingCooldown: Math.max(0, Math.ceil((apiState.cooldownEnds - now) / 1000))
    });
  });

  app.post("/api/gemini-lock", (req, res) => {
    const { user } = req.body;
    const now = Date.now();

    // Check if cooldown expired
    if (apiState.status === 'COOLDOWN' && now > apiState.cooldownEnds) {
      apiState.status = 'IDLE';
      apiState.user = '';
      apiState.cooldownEnds = 0;
    }

    if (apiState.status === 'BUSY') {
      return res.status(409).json({ error: `Sistema em uso por ${apiState.user}. Aguarde.` });
    }

    if (apiState.status === 'COOLDOWN') {
      const remaining = Math.ceil((apiState.cooldownEnds - now) / 1000);
      return res.status(429).json({ error: `API em resfriamento. Aguarde ${remaining} segundos.` });
    }

    apiState.status = 'BUSY';
    apiState.user = user || 'Usuário';
    res.json({ success: true });
  });

  app.post("/api/gemini-release", (req, res) => {
    apiState.status = 'COOLDOWN';
    apiState.user = '';
    // 2 minutes cooldown
    apiState.cooldownEnds = Date.now() + (2 * 60 * 1000);
    res.json({ success: true });
  });

  // API Routes
  app.get("/api/leads", async (req, res) => {
    try {
      if (useSupabase && supabase) {
        try {
          const { data: leads, error } = await supabase
            .from('leads')
            .select('*')
            .order('contactedAt', { ascending: false });
          
          if (error) throw error;
          return res.json(leads || []);
        } catch (error) {
          handleSupabaseError(error);
          throw error;
        }
      } else {
        return res.json(localDb.leads.sort((a: any, b: any) => {
          const dateA = a.contactedAt ? new Date(a.contactedAt).getTime() : 0;
          const dateB = b.contactedAt ? new Date(b.contactedAt).getTime() : 0;
          return dateB - dateA;
        }));
      }
    } catch (error) {
      // Supress error log and use local DB
      res.json(localDb.leads.sort((a: any, b: any) => {
        const dateA = a.contactedAt ? new Date(a.contactedAt).getTime() : 0;
        const dateB = b.contactedAt ? new Date(b.contactedAt).getTime() : 0;
        return dateB - dateA;
      }));
    }
  });

  app.post("/api/leads", async (req, res) => {
    const lead = req.body;
    
    try {
      if (useSupabase && supabase) {
        try {
          // Check for duplicates by name or phone
          const normName = (s?: string) => {
            if (!s) return '';
            return s.toLowerCase().trim()
              .replace(/\s+(ltda|me|epp|sa|s\.a\.|s\.a|inc|corp|grupo|cia|cia\.|companhia|industria|comercio|servicos|consultoria|gestao|participacoes|holding)\.?$/i, '')
              .replace(/\s+/g, ' ');
          };
          const normPhone = (s?: string) => s ? s.replace(/\D/g, '') : '';
          
          const bName = normName(lead.name);
          const bPhone = normPhone(lead.phone);
          
          // Fetch existing leads to check for duplicates
          const { data: existingLeads, error: fetchError } = await supabase
            .from('leads')
            .select('id, name, phone, contactedById, contactedByName');
            
          if (!fetchError && existingLeads) {
            const duplicate = existingLeads.find(h => {
              if (h.id === lead.id) return false; // Same lead being updated
              const hName = normName(h.name);
              const hPhone = normPhone(h.phone);
              
              if (bName && hName && bName === hName) return true;
              if (bPhone && hPhone && bPhone === hPhone && bPhone.length > 8) return true;
              return false;
            });
            
            if (duplicate && duplicate.contactedById !== lead.contactedById) {
              return res.status(409).json({ 
                error: `Este lead já pertence a outro usuário (${duplicate.contactedByName}).`,
                duplicateId: duplicate.id
              });
            }
          }

          const { error } = await supabase
            .from('leads')
            .upsert({
              id: lead.id,
              name: lead.name,
              address: lead.address,
              phone: lead.phone,
              whatsapp: lead.whatsapp,
              category: lead.category,
              segment: lead.segment,
              notes: lead.notes,
              distance: lead.distance,
              score: lead.score,
              imageUrl: lead.imageUrl,
              salesScript: lead.salesScript,
              instagram: lead.instagram,
              facebook: lead.facebook,
              gmb: lead.gmb,
              contactedAt: lead.contactedAt,
              contactedById: lead.contactedById,
              contactedByName: lead.contactedByName,
              scheduledAt: lead.scheduledAt,
              scheduledNote: lead.scheduledNote,
              savedAt: lead.savedAt
            });

          if (error) throw error;
        } catch (error) {
          handleSupabaseError(error);
          throw error;
        }
      } else {
        const normName = (s?: string) => {
          if (!s) return '';
          return s.toLowerCase().trim()
            .replace(/\s+(ltda|me|epp|sa|s\.a\.|s\.a|inc|corp|grupo|cia|cia\.|companhia|industria|comercio|servicos|consultoria|gestao|participacoes|holding)\.?$/i, '')
            .replace(/\s+/g, ' ');
        };
        const normPhone = (s?: string) => s ? s.replace(/\D/g, '') : '';
        
        const bName = normName(lead.name);
        const bPhone = normPhone(lead.phone);
        
        const duplicate = localDb.leads.find((h: any) => {
          if (h.id === lead.id) return false;
          const hName = normName(h.name);
          const hPhone = normPhone(h.phone);
          
          if (bName && hName && bName === hName) return true;
          if (bPhone && hPhone && bPhone === hPhone && bPhone.length > 8) return true;
          return false;
        });
        
        if (duplicate && duplicate.contactedById !== lead.contactedById) {
          return res.status(409).json({ 
            error: `Este lead já pertence a outro usuário (${duplicate.contactedByName}).`,
            duplicateId: duplicate.id
          });
        }

        const existingIndex = localDb.leads.findIndex((l: any) => l.id === lead.id);
        if (existingIndex >= 0) {
          localDb.leads[existingIndex] = lead as never;
        } else {
          localDb.leads.push(lead as never);
        }
        saveLocalDb();
      }
      res.json({ status: "ok" });
    } catch (error) {
      const existingIndex = localDb.leads.findIndex((l: any) => l.id === lead.id);
      if (existingIndex >= 0) {
        localDb.leads[existingIndex] = lead as never;
      } else {
        localDb.leads.push(lead as never);
      }
      saveLocalDb();
      res.json({ status: "ok", fallback: true });
    }
  });

  app.delete("/api/leads/:id", async (req, res) => {
    try {
      if (useSupabase && supabase) {
        try {
          const { error } = await supabase
            .from('leads')
            .delete()
            .eq('id', req.params.id);
          
          if (error) throw error;
        } catch (error) {
          handleSupabaseError(error);
          throw error;
        }
      } else {
        localDb.leads = localDb.leads.filter((l: any) => l.id !== req.params.id);
        saveLocalDb();
      }
      res.json({ status: "ok" });
    } catch (error) {
      localDb.leads = localDb.leads.filter((l: any) => l.id !== req.params.id);
      saveLocalDb();
      res.json({ status: "ok", fallback: true });
    }
  });

  app.get("/api/logs", async (req, res) => {
    try {
      if (useSupabase && supabase) {
        try {
          const { data: logs, error } = await supabase
            .from('logs')
            .select('*')
            .order('timestamp', { ascending: false });
          
          if (error) throw error;
          return res.json(logs || []);
        } catch (error) {
          handleSupabaseError(error);
          throw error;
        }
      } else {
        return res.json(localDb.logs.sort((a: any, b: any) => {
          const dateA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
          const dateB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
          return dateB - dateA;
        }));
      }
    } catch (error) {
      res.json(localDb.logs.sort((a: any, b: any) => {
        const dateA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
        const dateB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
        return dateB - dateA;
      }));
    }
  });

  app.post("/api/logs", async (req, res) => {
    const log = req.body;
    try {
      if (useSupabase && supabase) {
        try {
          const { error } = await supabase
            .from('logs')
            .insert({
              id: log.id,
              timestamp: log.timestamp,
              userId: log.userId,
              userName: log.userName,
              action: log.action,
              details: log.details
            });

          if (error) throw error;
        } catch (error) {
          handleSupabaseError(error);
          throw error;
        }
      } else {
        localDb.logs.push(log as never);
        saveLocalDb();
      }
      res.json({ status: "ok" });
    } catch (error) {
      localDb.logs.push(log as never);
      saveLocalDb();
      res.json({ status: "ok", fallback: true });
    }
  });

  // Health Check
  app.get("/api/health", (req, res) => {
    console.log("[HEALTH] Verificação de saúde recebida");
    res.json({ status: "ok", time: new Date().toISOString(), env: process.env.NODE_ENV });
  });

  // Vite middleware for development
  const isProduction = process.env.NODE_ENV === "production";
  console.log(`[SERVER] Iniciando em modo: ${isProduction ? 'Produção' : 'Desenvolvimento'}`);

  if (!isProduction) {
    try {
      const { createServer: createViteServer } = await import("vite");
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(vite.middlewares);
      console.log("[SERVER] Vite middleware montado com sucesso");
    } catch (e) {
      console.error("[SERVER] Erro ao montar Vite middleware:", e);
    }
  } else {
    const distPath = path.join(__dirname, "dist");
    console.log(`[SERVER] Servindo arquivos estáticos de: ${distPath}`);
    
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*all", (req, res) => {
        const indexPath = path.join(distPath, "index.html");
        if (fs.existsSync(indexPath)) {
          res.sendFile(indexPath);
        } else {
          console.error("[SERVER] index.html não encontrado em:", indexPath);
          res.status(404).send("Frontend não encontrado. Verifique o build.");
        }
      });
    } else {
      console.error("[SERVER] Diretório dist não encontrado em:", distPath);
      app.get("*all", (req, res) => {
        res.status(404).send("Frontend não encontrado. Diretório dist ausente.");
      });
    }
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`[SERVER] Servidor rodando em http://0.0.0.0:${PORT}`);
    console.log(`[SERVER] Supabase: ${useSupabase ? 'Ativado' : 'Desativado (usando banco local)'}`);
  }).on('error', (err) => {
    console.error("[SERVER] Erro ao iniciar servidor:", err);
  });
}

startServer().catch(err => {
  console.error("[SERVER] Erro crítico na inicialização:", err);
});
