import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
} from 'react-native';
import { NavigationProps, LeadFormData } from '@types/index';
import Logo from '@components/Logo/Logo';
import Input from '@components/Input/Input';
import Button from '@components/Button/Button';
import StorageService from '@services/StorageService';
import ExportService from '@services/ExportService';
import { formDataToLead, validateLeadForm, formatPhone } from '@utils/helpers';
import { useImmersiveMode } from '@hooks/useImmersiveMode';

const LeadCaptureScreen: React.FC<NavigationProps> = ({ navigation, route }) => {
  const { captadorId, captadorNome } = route.params;
  
  const [formData, setFormData] = useState<LeadFormData>({
    nome: '',
    email: '',
    telefone: '',
    empresa: '',
    observacao: '',
  });
  
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showExportOptions, setShowExportOptions] = useState(false);

  // Ativa o modo immersive
  useImmersiveMode();

  const handleInputChange = (field: keyof LeadFormData, value: string) => {
    let processedValue = value;
    
    // Formatação especial para telefone
    if (field === 'telefone') {
      processedValue = formatPhone(value);
    }
    
    setFormData(prev => ({
      ...prev,
      [field]: processedValue,
    }));
    
    // Remove erro do campo quando usuário começa a digitar
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: '',
      }));
    }
  };

  const handleSaveLead = async () => {
    // Valida o formulário
    const validation = validateLeadForm(formData);
    
    if (!validation.isValid) {
      const errorObj: Record<string, string> = {};
      validation.errors.forEach(error => {
        // Mapeia erros gerais para campos específicos
        if (error.includes('Nome')) errorObj.nome = error;
        else if (error.includes('Email')) errorObj.email = error;
        else if (error.includes('Telefone')) errorObj.telefone = error;
        else if (error.includes('Empresa')) errorObj.empresa = error;
      });
      setErrors(errorObj);
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      // Converte dados do formulário para Lead
      const lead = formDataToLead(formData);
      
      // Adiciona o lead ao captador
      await StorageService.addLeadToCaptador(captadorId, lead);
      
      // Limpa o formulário
      setFormData({
        nome: '',
        email: '',
        telefone: '',
        empresa: '',
        observacao: '',
      });
      
      Alert.alert(
        'Sucesso!',
        'Lead capturado com sucesso!',
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Erro ao salvar lead:', error);
      Alert.alert(
        'Erro',
        'Não foi possível salvar o lead. Tente novamente.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Sair',
      'Deseja realmente sair? Você precisará inserir seu nome novamente.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
            try {
              await StorageService.clearCurrentCaptador();
              navigation.replace('CaptadorScreen');
            } catch (error) {
              console.error('Erro ao fazer logout:', error);
            }
          },
        },
      ]
    );
  };

  const handleExportJSON = async () => {
    try {
      await ExportService.exportAsJSON();
      setShowExportOptions(false);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível exportar os dados como JSON.');
    }
  };

  const handleExportCSV = async () => {
    try {
      await ExportService.exportAsCSV();
      setShowExportOptions(false);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível exportar os dados como CSV.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          <Logo size="medium" />
          
          <View style={styles.captadorInfo}>
            <Text style={styles.captadorText}>Captador: {captadorNome}</Text>
            <View style={styles.headerButtons}>
              <TouchableOpacity
                style={styles.headerButton}
                onPress={() => navigation.navigate('LeadsListScreen', {
                  captadorId,
                  captadorNome,
                })}
              >
                <Text style={styles.headerButtonText}>📋</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.headerButton}
                onPress={() => setShowExportOptions(!showExportOptions)}
              >
                <Text style={styles.headerButtonText}>📊</Text>
              </TouchableOpacity>
            </View>
          </View>

          {showExportOptions && (
            <View style={styles.exportOptions}>
              <Button
                title="Exportar JSON"
                onPress={handleExportJSON}
                variant="secondary"
                style={styles.exportButtonItem}
              />
              <Button
                title="Exportar CSV"
                onPress={handleExportCSV}
                variant="secondary"
                style={styles.exportButtonItem}
              />
            </View>
          )}
          
          <View style={styles.form}>
            <Input
              label="Nome *"
              placeholder="Nome completo do lead"
              value={formData.nome}
              onChangeText={(value) => handleInputChange('nome', value)}
              error={errors.nome}
              autoCapitalize="words"
              autoCorrect={false}
            />

            <Input
              label="Email *"
              placeholder="email@exemplo.com"
              value={formData.email}
              onChangeText={(value) => handleInputChange('email', value)}
              error={errors.email}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Input
              label="Telefone *"
              placeholder="(11) 99999-9999"
              value={formData.telefone}
              onChangeText={(value) => handleInputChange('telefone', value)}
              error={errors.telefone}
              keyboardType="phone-pad"
              maxLength={15}
            />

            <Input
              label="Empresa *"
              placeholder="Nome da empresa"
              value={formData.empresa}
              onChangeText={(value) => handleInputChange('empresa', value)}
              error={errors.empresa}
              autoCapitalize="words"
            />

            <Input
              label="Observação"
              placeholder="Observações sobre o lead..."
              value={formData.observacao}
              onChangeText={(value) => handleInputChange('observacao', value)}
              multiline
              numberOfLines={4}
              style={styles.textArea}
            />

            <View style={styles.buttonContainer}>
              <Button
                title="Salvar Lead"
                onPress={handleSaveLead}
                loading={loading}
                disabled={loading}
              />

              <Button
                title="Sair"
                onPress={handleLogout}
                variant="danger"
                style={styles.logoutButton}
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  content: {
    flex: 1,
  },
  captadorInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#E8F4F8',
    borderRadius: 8,
  },
  captadorText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E86AB',
    flex: 1,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  headerButton: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  headerButtonText: {
    fontSize: 18,
  },
  exportOptions: {
    marginBottom: 20,
    flexDirection: 'row',
    gap: 12,
  },
  exportButtonItem: {
    flex: 1,
  },
  form: {
    flex: 1,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  buttonContainer: {
    marginTop: 24,
    gap: 12,
  },
  logoutButton: {
    marginTop: 8,
  },
});

export default LeadCaptureScreen;
