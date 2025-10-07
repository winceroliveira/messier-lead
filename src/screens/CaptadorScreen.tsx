import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
} from 'react-native';
import { NavigationProps } from '@types/index';
import Logo from '@components/Logo/Logo';
import Input from '@components/Input/Input';
import Button from '@components/Button/Button';
import StorageService from '@services/StorageService';
import { useImmersiveMode } from '@hooks/useImmersiveMode';

const CaptadorScreen: React.FC<NavigationProps> = ({ navigation }) => {
  const [nomeCaptador, setNomeCaptador] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Ativa o modo immersive
  useImmersiveMode();

  useEffect(() => {
    checkExistingCaptador();
  }, []);

  const checkExistingCaptador = async () => {
    try {
      const currentCaptador = await StorageService.getCurrentCaptador();
      if (currentCaptador) {
        // Se já existe um captador, vai direto para a tela de captação
        navigation.replace('LeadCaptureScreen', {
          captadorId: currentCaptador.id,
          captadorNome: currentCaptador.nome,
        });
      }
    } catch (error) {
      console.error('Erro ao verificar captador existente:', error);
    }
  };

  const handleSaveCaptador = async () => {
    if (!nomeCaptador.trim()) {
      setError('Nome do captador é obrigatório');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Busca ou cria o captador
      const captador = await StorageService.getOrCreateCaptador(nomeCaptador.trim());
      
      // Salva como captador atual
      await StorageService.setCurrentCaptador(captador);

      // Navega para a tela de captação
      navigation.replace('LeadCaptureScreen', {
        captadorId: captador.id,
        captadorNome: captador.nome,
      });
    } catch (error) {
      console.error('Erro ao salvar captador:', error);
      Alert.alert(
        'Erro',
        'Não foi possível salvar o nome do captador. Tente novamente.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (text: string) => {
    setNomeCaptador(text);
    if (error) {
      setError('');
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
          <Logo size="large" />
          
          <View style={styles.form}>
            <Input
              label="Nome do Captador"
              placeholder="Digite seu nome"
              value={nomeCaptador}
              onChangeText={handleInputChange}
              error={error}
              autoCapitalize="words"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={handleSaveCaptador}
            />

            <Button
              title="Continuar"
              onPress={handleSaveCaptador}
              loading={loading}
              disabled={loading || !nomeCaptador.trim()}
            />
          </View>

          <View style={styles.info}>
            <Text style={styles.infoText}>
              Digite seu nome para começar a captar leads
            </Text>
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
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  form: {
    width: '100%',
    maxWidth: 400,
    marginBottom: 32,
  },
  info: {
    alignItems: 'center',
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default CaptadorScreen;
