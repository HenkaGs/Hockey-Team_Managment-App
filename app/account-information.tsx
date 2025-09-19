import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TextInput, Image, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/common/Button';
import { Colors } from '@/constants/Colors';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDoc, updateDoc } from 'firebase/firestore';
import { app } from '@/utils/firebase';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';

export default function AccountInformationScreen() {
  const insets = useSafeAreaInsets();
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fields, setFields] = useState({
    fullName: '',
    username: '',
    email: '',
    phone: '',
    photoUrl: '',
    dateOfBirth: '',
    jerseyNumber: '',
    position: '',
    nationality: '',
    height: '',
    weight: '',
  });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const auth = getAuth(app);
        const currentUser = auth.currentUser;
        if (!currentUser) {
          setLoading(false);
          return;
        }
        const db = getFirestore(app);
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDocSnap = await getDoc(userDocRef);
        if (userDocSnap.exists()) {
          const data = userDocSnap.data();
          setUserData(data);
          setFields({
            fullName: data.fullName || '',
            username: data.username || '',
            email: data.email || '',
            phone: data.phone || '',
            photoUrl: data.photoUrl || '',
            dateOfBirth: data.dateOfBirth || '',
            jerseyNumber: data.jerseyNumber || '',
            position: data.position || '',
            nationality: data.nationality || '',
            height: data.height || '',
            weight: data.weight || '',
          });
        }
        setLoading(false);
      } catch (error) {
        setLoading(false);
      }
    };
    fetchUserData();
  }, []);

  const handleChange = (key: string, value: string) => {
    setFields(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const auth = getAuth(app);
      const currentUser = auth.currentUser;
      if (!currentUser) {
        setSaving(false);
        return;
      }
      const db = getFirestore(app);
      const userDocRef = doc(db, 'users', currentUser.uid);
      await updateDoc(userDocRef, {
        fullName: fields.fullName,
        username: fields.username,
        phone: fields.phone,
        photoUrl: fields.photoUrl,
        dateOfBirth: fields.dateOfBirth,
        jerseyNumber: fields.jerseyNumber,
        position: fields.position,
        nationality: fields.nationality,
        height: fields.height,
        weight: fields.weight,
      });
      setSaving(false);
      Alert.alert('Success', 'Account information updated.');
    } catch (error) {
      setSaving(false);
      Alert.alert('Error', 'Failed to update account information.');
    }
  };

  // Add image picker handler
  const handlePickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert('Permission Required', 'You need to grant media library permissions to upload a profile picture.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets && result.assets[0]?.uri) {
      setFields(prev => ({ ...prev, photoUrl: result.assets[0].uri }));
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top, justifyContent: 'center', alignItems: 'center' }]}> 
        <ActivityIndicator size="large" color={Colors.primary[500]} />
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top }]}
      contentContainerStyle={{ padding: 16, paddingBottom: 64 }} // More bottom padding
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.header}>Account Information</Text>
      <Text style={styles.backButton} onPress={() => router.back()}>&lt; Back to Profile</Text>
      <View style={styles.avatarContainer}>
        <Image 
          source={{ uri: fields.photoUrl || 'https://images.pexels.com/photos/6146931/pexels-photo-6146931.jpeg' }} 
          style={styles.avatar} 
        />
        <Text style={{ color: Colors.primary[500], marginTop: 8, textAlign: 'center' }} onPress={handlePickImage}>
          Change Photo
        </Text>
      </View>
      <Text style={styles.label}>Full Name</Text>
      <TextInput
        style={styles.input}
        value={fields.fullName}
        onChangeText={text => handleChange('fullName', text)}
        placeholder="Full Name"
      />
      <Text style={styles.label}>Username</Text>
      <TextInput
        style={styles.input}
        value={fields.username}
        onChangeText={text => handleChange('username', text)}
        placeholder="Username"
      />
      <Text style={styles.label}>Email (cannot change)</Text>
      <TextInput
        style={[styles.input, { backgroundColor: Colors.neutral[200] }]}
        value={fields.email}
        editable={false}
      />
      <Text style={styles.label}>Phone</Text>
      <TextInput
        style={styles.input}
        value={fields.phone}
        onChangeText={text => handleChange('phone', text)}
        placeholder="Phone"
        keyboardType="phone-pad"
      />
      <Text style={styles.label}>Date of Birth</Text>
      <TextInput
        style={styles.input}
        value={fields.dateOfBirth}
        onChangeText={text => handleChange('dateOfBirth', text)}
        placeholder="YYYY-MM-DD"
      />
      <Text style={styles.label}>Jersey Number</Text>
      <TextInput
        style={styles.input}
        value={fields.jerseyNumber}
        onChangeText={text => handleChange('jerseyNumber', text)}
        placeholder="Jersey Number"
        keyboardType="numeric"
      />
      <Text style={styles.label}>Position</Text>
      <TextInput
        style={styles.input}
        value={fields.position}
        onChangeText={text => handleChange('position', text)}
        placeholder="Position (e.g. Forward, Defense, Goalie)"
      />
      {/* Optionally, use a dropdown for position selection */}
      {/*
      <Picker
        selectedValue={fields.position}
        onValueChange={value => handleChange('position', value)}
        style={styles.input}
      >
        <Picker.Item label="Select Position" value="" />
        <Picker.Item label="Forward" value="Forward" />
        <Picker.Item label="Defense" value="Defense" />
        <Picker.Item label="Goalie" value="Goalie" />
      </Picker>
      */}
      <Text style={styles.label}>Nationality</Text>
      <TextInput
        style={styles.input}
        value={fields.nationality}
        onChangeText={text => handleChange('nationality', text)}
        placeholder="Nationality"
      />
      <Text style={styles.label}>Height (cm or ft/in)</Text>
      <TextInput
        style={styles.input}
        value={fields.height}
        onChangeText={text => handleChange('height', text)}
        placeholder="Height"
      />
      <Text style={styles.label}>Weight (kg or lbs)</Text>
      <TextInput
        style={styles.input}
        value={fields.weight}
        onChangeText={text => handleChange('weight', text)}
        placeholder="Weight"
        keyboardType="numeric"
      />
      <Button
        title={saving ? 'Saving...' : 'Save Changes'}
        onPress={handleSave}
        disabled={saving}
        style={styles.saveButton} // Only use the style from StyleSheet
      />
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
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: Colors.primary[500],
  },
  label: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: Colors.neutral[700],
    marginBottom: 4,
    marginTop: 12,
  },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: Colors.neutral[200],
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 8,
    fontFamily: 'Inter-Regular',
  },
  saveButton: {
    marginTop: 24,
    marginBottom: 48, // Increase margin to ensure visibility
  },
});
