import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  showTagline?: boolean;
}

const Logo: React.FC<LogoProps> = ({ size = 'medium', showTagline = true }) => {
  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return { fontSize: 24, marginBottom: 8 };
      case 'large':
        return { fontSize: 36, marginBottom: 12 };
      default:
        return { fontSize: 30, marginBottom: 10 };
    }
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, getSizeStyles()]}>
        Messier Lead
      </Text>
      {showTagline && (
        <Text style={[styles.tagline, size === 'small' && styles.taglineSmall]}>
          Captação Inteligente de Leads
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#2E86AB',
    textAlign: 'center',
    marginBottom: 10,
  },
  tagline: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  taglineSmall: {
    fontSize: 12,
  },
});

export default Logo;
