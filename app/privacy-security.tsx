import React from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/Colors';
import { router } from 'expo-router';

export default function PrivacySecurityScreen() {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={[styles.container, { paddingTop: insets.top }]}
      contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.header}>Privacy & Security</Text>
      <Text style={styles.backButton} onPress={() => router.back()}>&lt; Back to Profile</Text>
      <Text style={styles.text}>
        Your privacy and security are important to us. We securely store your account information and never share your personal data with third parties without your consent. You can update your account details at any time. For more information, contact support.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral[50],
  },
  header: {
    fontFamily: 'Poppins-Bold',
    fontSize: 24,
    color: Colors.neutral[900],
    marginBottom: 24,
    textAlign: 'center',
  },
  backButton: {
    color: Colors.primary[500],
    fontSize: 16,
    marginBottom: 12,
    textAlign: 'left',
    fontFamily: 'Inter-Medium',
  },
  text: {
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    color: Colors.neutral[800],
    lineHeight: 24,
  },
});
