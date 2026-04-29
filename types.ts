
// Fix: Added email and made username/role optional to support both Lead Mining and Community Portal user models
export interface User {
  id: string;
  name: string;
  username?: string;
  email: string;
  password?: string;
  role?: 'Vendedor' | 'Administrador' | 'SuperAdmin';
}

export interface Business {
  id: string;
  name: string;
  address: string;
  phone: string;
  whatsapp: string;
  category: string;
  segment: string;
  notes: string;
  distance?: string;
  score?: 'QUENTE' | 'MORNO' | 'FRIO';
  salesScript?: string;
  instagram?: string;
  facebook?: string;
  gmb?: string;
  contactedAt?: string;
  contactedById?: string;
  contactedByName?: string;
  imageUrl: string;
  scheduledAt?: string;
  scheduledNote?: string;
  status?: string;
  savedAt?: string;
}

export type AuditAction = 'LOGIN' | 'LOGOUT' | 'BUSCA' | 'ABORDAGEM' | 'UPDATE_NOTE' | 'SCHEDULE' | 'UNSCHEDULE' | 'DELETE_LEAD';

export interface AuditLog {
  id: string;
  timestamp: string;
  userName: string;
  userId: string;
  action: AuditAction;
  details: string;
}

export interface SearchState {
  results: Business[];
  loading: boolean;
  selectedBusiness: Business | null;
}

// Fix: Exporting missing types for the community portal functionality

export interface NavLinkItem {
  name: string;
  path: string;
}

export interface Comercio {
  id: number;
  name: string;
  category: string;
  description: string;
  imageUrl: string;
  address: string;
  userId?: string;
  phone?: string;
  whatsapp?: string;
}

export interface Noticia {
  id: number;
  title: string;
  summary: string;
  author: string;
  date: string;
  imageUrl: string;
  type: string;
}

export interface Vaga {
  id: number;
  title: string;
  company: string;
  location: string;
  type: string;
  imageUrl: string;
}

export interface Pet {
  id: number;
  name: string;
  breed: string;
  age: string;
  imageUrl: string;
  status: string;
}

export interface PessoaDesaparecida {
  id: number;
  name: string;
  age: number;
  lastSeen: string;
  imageUrl: string;
}

export interface BlogPost {
  id: number;
  title: string;
  author: string;
  summary: string;
  imageUrl: string;
}
