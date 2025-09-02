import React from 'react';
import { View, Text, StyleSheet, Image, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Button } from '@/components/ui/Button';

export default function WelcomeScreen() {
  const router = useRouter();

  const navigateToLogin = () => {
    router.push('/(auth)/login');
  };

  const navigateToRegister = () => {
    router.push('/(auth)/register');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>M</Text>
          </View>
          <Text style={styles.appName}>MediVault</Text>
        </View>
        <Text style={styles.tagline}>Secure Patient Records Management</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.featureContainer}>
          <View style={styles.feature}>
            <View style={[styles.featureIcon, { backgroundColor: '#E8F0FE' }]}>
              <Text style={[styles.featureIconText, { color: '#1A73E8' }]}>🔒</Text>
            </View>
            <View style={styles.featureTextContainer}>
              <Text style={styles.featureTitle}>Secure Storage</Text>
              <Text style={styles.featureDescription}>Keep patient data safe with encryption</Text>
            </View>
          </View>

          <View style={styles.feature}>
            <View style={[styles.featureIcon, { backgroundColor: '#E6F4EA' }]}>
              <Text style={[styles.featureIconText, { color: '#34A853' }]}>📊</Text>
            </View>
            <View style={styles.featureTextContainer}>
              <Text style={styles.featureTitle}>Easy Management</Text>
              <Text style={styles.featureDescription}>Organize records efficiently</Text>
            </View>
          </View>

          <View style={styles.feature}>
            <View style={[styles.featureIcon, { backgroundColor: '#FEF7E0' }]}>
              <Text style={[styles.featureIconText, { color: '#FBBC04' }]}>🔍</Text>
            </View>
            <View style={styles.featureTextContainer}>
              <Text style={styles.featureTitle}>Quick Search</Text>
              <Text style={styles.featureDescription}>Find patient data instantly</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <Button 
          label="Create Account" 
          onPress={navigateToRegister}
          style={styles.registerButton}
        />
        <Button 
          label="Login" 
          variant="outline"
          onPress={navigateToLogin}
          style={styles.loginButton}
        />
        <Text style={styles.termsText}>
          By continuing, you agree to our Terms of Service and Privacy Policy
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A73E8',
  },
  header: {
    padding: 24,
    alignItems: 'center',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  logoText: {
    fontFamily: 'Inter-Bold',
    fontSize: 24,
    color: '#1A73E8',
  },
  appName: {
    fontFamily: 'Inter-Bold',
    fontSize: 28,
    color: '#FFFFFF',
  },
  tagline: {
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  featureContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 8,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  featureIconText: {
    fontSize: 24,
  },
  featureTextContainer: {
    flex: 1,
  },
  featureTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: 16,
    color: '#333333',
    marginBottom: 4,
  },
  featureDescription: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#666666',
  },
  footer: {
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  registerButton: {
    backgroundColor: '#1A73E8',
    marginBottom: 12,
  },
  loginButton: {
    marginBottom: 16,
  },
  termsText: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
  },
});