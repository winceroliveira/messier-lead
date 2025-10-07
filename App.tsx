import React from 'react';
import { AppRegistry, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import * as NavigationBar from 'expo-navigation-bar';
import { RootStackParamList } from '@types/index';
import CaptadorScreen from '@screens/CaptadorScreen';
import LeadCaptureScreen from '@screens/LeadCaptureScreen';
import LeadsListScreen from '@screens/LeadsListScreen';

const Stack = createStackNavigator<RootStackParamList>();

const App: React.FC = () => {
  // Configura o modo immersive para Android
  React.useEffect(() => {
    if (Platform.OS === 'android') {
      NavigationBar.setVisibilityAsync('hidden');
    }
  }, []);

  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Stack.Navigator
        initialRouteName="CaptadorScreen"
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: '#F8F9FA' },
        }}
      >
        <Stack.Screen
          name="CaptadorScreen"
          component={CaptadorScreen}
          options={{
            title: 'Messier Lead',
          }}
        />
        <Stack.Screen
          name="LeadCaptureScreen"
          component={LeadCaptureScreen}
          options={{
            title: 'Captação de Leads',
          }}
        />
        <Stack.Screen
          name="LeadsListScreen"
          component={LeadsListScreen}
          options={{
            title: 'Lista de Leads',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default App;

// Registra o componente principal
AppRegistry.registerComponent('main', () => App);
