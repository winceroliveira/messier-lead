import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Lead, LeadFormData } from '@types/index';
import Logo from '@components/Logo/Logo';
import Input from '@components/Input/Input';
import Button from '@components/Button/Button';
import { validateLeadForm, formatPhone } from '@utils/helpers';
import { useImmersiveMode } from '@hooks/useImmersiveMode';

interface EditLeadModalProps {
  visible: boolean;
  lead: Lead | null;
  onClose: () => void;
  onSave: (updatedLead: Lead) => void;
}

const EditLeadModal: React.FC<EditLeadModalProps> = ({
  visible,
  lead,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState<LeadFormData>({
    nome: '',
    email: '',
    telefone: '',
    empresa: '',
    observacao: '',
  });
  
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Ativa o modo immersive
  useImmersiveMode();

  useEffect(() => {
    if (lead) {
      setFormData({
        nome: lead.nome,
        email: lead.email,
        telefone: lead.telefone,
        empresa: lead.empresa,
        observacao: lead.observacao,
      });
      setErrors({});
    }
  }, [lead]);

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

  const handleSave = () => {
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

    if (!lead) return;

    setLoading(true);
    setErrors({});

    try {
      // Cria o lead atualizado mantendo ID e data originais
      const updatedLead: Lead = {
        id: lead.id,
        nome: formData.nome.trim(),
        email: formData.email.trim().toLowerCase(),
        telefone: formData.telefone.trim(),
        empresa: formData.empresa.trim(),
        observacao: formData.observacao.trim(),
        dataCaptacao: lead.dataCaptacao, // Mantém a data original
      };
      
      onSave(updatedLead);
      onClose();
    } catch (error) {
      console.error('Erro ao salvar lead:', error);
      Alert.alert(
        'Erro',
        'Não foi possível salvar as alterações. Tente novamente.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      nome: '',
      email: '',
      telefone: '',
      empresa: '',
      observacao: '',
    });
    setErrors({});
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            <Logo size="small" />
            
            <View style={styles.header}>
              <Button
                title="Cancelar"
                onPress={handleClose}
                variant="secondary"
                style={styles.cancelButton}
              />
              <Button
                title="Salvar"
                onPress={handleSave}
                loading={loading}
                disabled={loading}
                style={styles.saveButton}
              />
            </View>
            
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
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 12,
  },
  cancelButton: {
    flex: 1,
  },
  saveButton: {
    flex: 1,
  },
  form: {
    flex: 1,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
});

export default EditLeadModal;
