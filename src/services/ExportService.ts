import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { AppData, Captador, Lead } from '@types/index';
import StorageService from './StorageService';

class ExportService {
  // Exporta dados como JSON
  async exportAsJSON(): Promise<void> {
    try {
      const appData = await StorageService.exportAllData();
      const fileName = `messier_leads_${this.getCurrentDateString()}.json`;
      const filePath = `${FileSystem.documentDirectory}${fileName}`;
      
      // Salva arquivo JSON
      await FileSystem.writeAsStringAsync(filePath, JSON.stringify(appData, null, 2));
      
      // Compartilha o arquivo
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(filePath, {
          mimeType: 'application/json',
          dialogTitle: 'Exportar Dados - Messier Lead',
        });
      }
    } catch (error) {
      console.error('Erro ao exportar JSON:', error);
      throw new Error('Falha ao exportar dados como JSON');
    }
  }

  // Exporta dados como CSV
  async exportAsCSV(): Promise<void> {
    try {
      const appData = await StorageService.exportAllData();
      const fileName = `messier_leads_${this.getCurrentDateString()}.csv`;
      const filePath = `${FileSystem.documentDirectory}${fileName}`;
      
      // Cria cabeçalho CSV
      let csvContent = 'Captador,Nome Lead,Email,Telefone,Empresa,Observação,Data Captação\n';
      
      // Adiciona dados de cada captador
      appData.captadores.forEach(captador => {
        captador.leads.forEach(lead => {
          const row = [
            this.escapeCSVField(captador.nome),
            this.escapeCSVField(lead.nome),
            this.escapeCSVField(lead.email),
            this.escapeCSVField(lead.telefone),
            this.escapeCSVField(lead.empresa),
            this.escapeCSVField(lead.observacao),
            this.escapeCSVField(lead.dataCaptacao),
          ].join(',');
          
          csvContent += row + '\n';
        });
      });
      
      // Salva arquivo CSV
      await FileSystem.writeAsStringAsync(filePath, csvContent);
      
      // Compartilha o arquivo
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(filePath, {
          mimeType: 'text/csv',
          dialogTitle: 'Exportar Dados - Messier Lead',
        });
      }
    } catch (error) {
      console.error('Erro ao exportar CSV:', error);
      throw new Error('Falha ao exportar dados como CSV');
    }
  }

  // Exporta dados de um captador específico como JSON
  async exportCaptadorAsJSON(captadorId: string): Promise<void> {
    try {
      const captador = await StorageService.getCaptadorById(captadorId);
      if (!captador) {
        throw new Error('Captador não encontrado');
      }
      
      const fileName = `messier_leads_${this.sanitizeFileName(captador.nome)}_${this.getCurrentDateString()}.json`;
      const filePath = `${FileSystem.documentDirectory}${fileName}`;
      
      // Salva arquivo JSON
      await FileSystem.writeAsStringAsync(filePath, JSON.stringify(captador, null, 2));
      
      // Compartilha o arquivo
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(filePath, {
          mimeType: 'application/json',
          dialogTitle: `Exportar Dados do Captador ${captador.nome}`,
        });
      }
    } catch (error) {
      console.error('Erro ao exportar captador JSON:', error);
      throw new Error('Falha ao exportar dados do captador');
    }
  }

  // Exporta dados de um captador específico como CSV
  async exportCaptadorAsCSV(captadorId: string): Promise<void> {
    try {
      const captador = await StorageService.getCaptadorById(captadorId);
      if (!captador) {
        throw new Error('Captador não encontrado');
      }
      
      const fileName = `messier_leads_${this.sanitizeFileName(captador.nome)}_${this.getCurrentDateString()}.csv`;
      const filePath = `${FileSystem.documentDirectory}${fileName}`;
      
      // Cria cabeçalho CSV
      let csvContent = 'Nome Lead,Email,Telefone,Empresa,Observação,Data Captação\n';
      
      // Adiciona dados dos leads
      captador.leads.forEach(lead => {
        const row = [
          this.escapeCSVField(lead.nome),
          this.escapeCSVField(lead.email),
          this.escapeCSVField(lead.telefone),
          this.escapeCSVField(lead.empresa),
          this.escapeCSVField(lead.observacao),
          this.escapeCSVField(lead.dataCaptacao),
        ].join(',');
        
        csvContent += row + '\n';
      });
      
      // Salva arquivo CSV
      await FileSystem.writeAsStringAsync(filePath, csvContent);
      
      // Compartilha o arquivo
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(filePath, {
          mimeType: 'text/csv',
          dialogTitle: `Exportar Dados do Captador ${captador.nome}`,
        });
      }
    } catch (error) {
      console.error('Erro ao exportar captador CSV:', error);
      throw new Error('Falha ao exportar dados do captador');
    }
  }

  // Utilitários privados
  private getCurrentDateString(): string {
    const now = new Date();
    return now.toISOString().split('T')[0].replace(/-/g, '');
  }

  private sanitizeFileName(name: string): string {
    return name.replace(/[^a-zA-Z0-9]/g, '_');
  }

  private escapeCSVField(field: string): string {
    // Se o campo contém vírgula, aspas ou quebra de linha, envolve em aspas
    if (field.includes(',') || field.includes('"') || field.includes('\n')) {
      return `"${field.replace(/"/g, '""')}"`;
    }
    return field;
  }

  // Salva dados localmente (sem compartilhar)
  async saveDataLocally(format: 'json' | 'csv'): Promise<string> {
    try {
      const appData = await StorageService.exportAllData();
      const extension = format === 'json' ? 'json' : 'csv';
      const fileName = `messier_leads_${this.getCurrentDateString()}.${extension}`;
      const filePath = `${FileSystem.documentDirectory}${fileName}`;
      
      let content: string;
      
      if (format === 'json') {
        content = JSON.stringify(appData, null, 2);
      } else {
        // CSV
        let csvContent = 'Captador,Nome Lead,Email,Telefone,Empresa,Observação,Data Captação\n';
        
        appData.captadores.forEach(captador => {
          captador.leads.forEach(lead => {
            const row = [
              this.escapeCSVField(captador.nome),
              this.escapeCSVField(lead.nome),
              this.escapeCSVField(lead.email),
              this.escapeCSVField(lead.telefone),
              this.escapeCSVField(lead.empresa),
              this.escapeCSVField(lead.observacao),
              this.escapeCSVField(lead.dataCaptacao),
            ].join(',');
            
            csvContent += row + '\n';
          });
        });
        
        content = csvContent;
      }
      
      await FileSystem.writeAsStringAsync(filePath, content);
      return filePath;
    } catch (error) {
      console.error('Erro ao salvar dados localmente:', error);
      throw new Error('Falha ao salvar dados localmente');
    }
  }
}

export default new ExportService();
