// Tipos para o app Messier Lead

export interface Lead {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  empresa: string;
  observacao: string;
  dataCaptacao: string; // ISO string
}

export interface Captador {
  id: string;
  nome: string;
  leads: Lead[];
}

export interface AppData {
  captadores: Captador[];
}

export interface LeadFormData {
  nome: string;
  email: string;
  telefone: string;
  empresa: string;
  observacao: string;
}

export interface NavigationProps {
  navigation: any;
  route: any;
}

export type RootStackParamList = {
  CaptadorScreen: undefined;
  LeadCaptureScreen: {
    captadorId: string;
    captadorNome: string;
  };
  LeadsListScreen: {
    captadorId: string;
    captadorNome: string;
  };
};

export interface StorageKeys {
  APP_DATA: string;
  CURRENT_CAPTADOR: string;
}
