import { useEffect } from 'react';
import { Platform } from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';

export const useImmersiveMode = () => {
  useEffect(() => {
    if (Platform.OS === 'android') {
      // Configura o modo immersive para esconder a barra de navegação
      NavigationBar.setVisibilityAsync('hidden');
    }
  }, []);
};
