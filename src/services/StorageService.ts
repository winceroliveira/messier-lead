import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppData, Captador, Lead, StorageKeys } from '@types/index';
import { generateId } from '@utils/helpers';

const STORAGE_KEYS: StorageKeys = {
  APP_DATA: '@messier_lead_app_data',
  CURRENT_CAPTADOR: '@messier_lead_current_captador',
};

class StorageService {
  // Carrega todos os dados do app
  async loadAppData(): Promise<AppData> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.APP_DATA);
      if (data) {
        return JSON.parse(data);
      }
      return { captadores: [] };
    } catch (error) {
      console.error('Erro ao carregar dados do app:', error);
      return { captadores: [] };
    }
  }

  // Salva todos os dados do app
  async saveAppData(data: AppData): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.APP_DATA, JSON.stringify(data));
    } catch (error) {
      console.error('Erro ao salvar dados do app:', error);
      throw error;
    }
  }

  // Busca ou cria um captador pelo nome
  async getOrCreateCaptador(nome: string): Promise<Captador> {
    try {
      const appData = await this.loadAppData();
      
      // Busca captador existente
      let captador = appData.captadores.find(c => c.nome.toLowerCase() === nome.toLowerCase());
      
      if (!captador) {
        // Cria novo captador
        captador = {
          id: generateId(),
          nome: nome.trim(),
          leads: [],
        };
        
        appData.captadores.push(captador);
        await this.saveAppData(appData);
      }
      
      return captador;
    } catch (error) {
      console.error('Erro ao buscar/criar captador:', error);
      throw error;
    }
  }

  // Adiciona um lead a um captador
  async addLeadToCaptador(captadorId: string, lead: Lead): Promise<void> {
    try {
      const appData = await this.loadAppData();
      
      const captador = appData.captadores.find(c => c.id === captadorId);
      if (!captador) {
        throw new Error('Captador não encontrado');
      }
      
      captador.leads.push(lead);
      await this.saveAppData(appData);
    } catch (error) {
      console.error('Erro ao adicionar lead:', error);
      throw error;
    }
  }

  // Remove um lead de um captador
  async removeLeadFromCaptador(captadorId: string, leadId: string): Promise<void> {
    try {
      const appData = await this.loadAppData();
      
      const captador = appData.captadores.find(c => c.id === captadorId);
      if (!captador) {
        throw new Error('Captador não encontrado');
      }
      
      const leadIndex = captador.leads.findIndex(lead => lead.id === leadId);
      if (leadIndex === -1) {
        throw new Error('Lead não encontrado');
      }
      
      captador.leads.splice(leadIndex, 1);
      await this.saveAppData(appData);
    } catch (error) {
      console.error('Erro ao remover lead:', error);
      throw error;
    }
  }

  // Atualiza um lead de um captador
  async updateLeadInCaptador(captadorId: string, leadId: string, updatedLead: Lead): Promise<void> {
    try {
      const appData = await this.loadAppData();
      
      const captador = appData.captadores.find(c => c.id === captadorId);
      if (!captador) {
        throw new Error('Captador não encontrado');
      }
      
      const leadIndex = captador.leads.findIndex(lead => lead.id === leadId);
      if (leadIndex === -1) {
        throw new Error('Lead não encontrado');
      }
      
      // Mantém o ID e data de captação originais
      captador.leads[leadIndex] = {
        ...updatedLead,
        id: leadId,
        dataCaptacao: captador.leads[leadIndex].dataCaptacao,
      };
      
      await this.saveAppData(appData);
    } catch (error) {
      console.error('Erro ao atualizar lead:', error);
      throw error;
    }
  }

  // Busca captador por ID
  async getCaptadorById(id: string): Promise<Captador | null> {
    try {
      const appData = await this.loadAppData();
      return appData.captadores.find(c => c.id === id) || null;
    } catch (error) {
      console.error('Erro ao buscar captador por ID:', error);
      return null;
    }
  }

  // Salva captador atual
  async setCurrentCaptador(captador: Captador): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_CAPTADOR, JSON.stringify(captador));
    } catch (error) {
      console.error('Erro ao salvar captador atual:', error);
      throw error;
    }
  }

  // Busca captador atual
  async getCurrentCaptador(): Promise<Captador | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.CURRENT_CAPTADOR);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Erro ao buscar captador atual:', error);
      return null;
    }
  }

  // Remove captador atual (logout)
  async clearCurrentCaptador(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_CAPTADOR);
    } catch (error) {
      console.error('Erro ao limpar captador atual:', error);
      throw error;
    }
  }

  // Exporta todos os dados
  async exportAllData(): Promise<AppData> {
    try {
      return await this.loadAppData();
    } catch (error) {
      console.error('Erro ao exportar dados:', error);
      throw error;
    }
  }

  // Limpa todos os dados (função de emergência)
  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.APP_DATA);
      await AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_CAPTADOR);
    } catch (error) {
      console.error('Erro ao limpar todos os dados:', error);
      throw error;
    }
  }

  // Estatísticas dos dados
  async getStats(): Promise<{ totalCaptadores: number; totalLeads: number }> {
    try {
      const appData = await this.loadAppData();
      const totalLeads = appData.captadores.reduce((sum, captador) => sum + captador.leads.length, 0);
      
      return {
        totalCaptadores: appData.captadores.length,
        totalLeads,
      };
    } catch (error) {
      console.error('Erro ao obter estatísticas:', error);
      return { totalCaptadores: 0, totalLeads: 0 };
    }
  }
}

export default new StorageService();
