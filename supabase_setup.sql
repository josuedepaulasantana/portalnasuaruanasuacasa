-- Copie e cole este código no "SQL Editor" do seu painel Supabase

-- 1. Tabela de Usuários
CREATE TABLE IF NOT EXISTS public.users (
    id text PRIMARY KEY,
    name text,
    username text UNIQUE,
    email text,
    password text,
    role text DEFAULT 'Vendedor',
    created_at timestamp with time zone DEFAULT now()
);

-- 2. Tabela de Leads (Clientes)
-- Nota: Usamos aspas em alguns campos para manter compatibilidade com o código existente (camelCase)
CREATE TABLE IF NOT EXISTS public.leads (
    id text PRIMARY KEY,
    name text,
    address text,
    phone text,
    whatsapp text,
    category text,
    segment text,
    notes text,
    distance text,
    score text,
    "imageUrl" text,
    "salesScript" text,
    instagram text,
    facebook text,
    gmb text,
    "contactedAt" text,
    "contactedById" text,
    "contactedByName" text,
    "scheduledAt" text,
    "scheduledNote" text,
    "savedAt" text,
    created_at timestamp with time zone DEFAULT now()
);

-- 3. Tabela de Logs (Auditoria)
CREATE TABLE IF NOT EXISTS public.logs (
    id text PRIMARY KEY,
    timestamp text,
    "userId" text,
    "userName" text,
    action text,
    details text,
    created_at timestamp with time zone DEFAULT now()
);

-- (Opcional) Desabilitar Row Level Security para facilitar o acesso inicial via API
-- Em produção, recomenda-se configurar Policies adequadas
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.logs ENABLE ROW LEVEL SECURITY;

-- Criar políticas públicas para permitir leitura/escrita (Modo Desenvolvimento)
-- ATENÇÃO: Isso permite que qualquer pessoa com a chave ANON leia/escreva.
-- Para maior segurança, configure políticas baseadas em autenticação posteriormente.

CREATE POLICY "Acesso total a users" ON public.users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Acesso total a leads" ON public.leads FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Acesso total a logs" ON public.logs FOR ALL USING (true) WITH CHECK (true);
