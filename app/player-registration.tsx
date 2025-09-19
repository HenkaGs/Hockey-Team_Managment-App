import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, ScrollView, KeyboardAvoidingView, Platform, Alert, TouchableOpacity, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Colors } from '@/constants/Colors';
import { ArrowLeft, Camera, Upload, Calendar, Hash, Medal, Shirt } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { getFirestore, collection, addDoc, query, where, getDocs, updateDoc, doc, getDoc } from 'firebase/firestore';
import { app } from '@/utils/firebase';
import { Picker } from '@react-native-picker/picker';

export default function PlayerRegistrationScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const teamId = params.teamId as string;
  
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [jerseyNumber, setJerseyNumber] = useState('');
  const [position, setPosition] = useState('');
  const [nationality, setNationality] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [playerPhoto, setPlayerPhoto] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPositionDropdown, setShowPositionDropdown] = useState(false);
  const [playerAccounts, setPlayerAccounts] = useState<any[]>([]);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>('');

  // Position options
  const positions = [
    "Goalkeeper",
    "Defender",
    "Midfielder",
    "Forward",
    "Utility Player"
  ];
  
  const selectPosition = (pos: string) => {
    setPosition(pos);
    setShowPositionDropdown(false);
  };

  const handleTakePhoto = async () => {
    // Request camera permissions
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert("Permission Required", "You need to grant camera permissions to take a photo.");
      return;
    }
    
    // Launch camera
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    
    if (!result.canceled) {
      setPlayerPhoto(result.assets[0].uri);
    }
  };

  const handleUploadPhoto = async () => {
    // Request media library permissions
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert("Permission Required", "You need to grant media library permissions to upload a photo.");
      return;
    }
    
    // Launch image picker
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    
    if (!result.canceled) {
      setPlayerPhoto(result.assets[0].uri);
    }
  };

  React.useEffect(() => {
    // Fetch all user accounts with role 'Player'
    const fetchPlayers = async () => {
      const db = getFirestore(app);
      const q = query(collection(db, 'users'), where('role', '==', 'Player'));
      const snap = await getDocs(q);
      setPlayerAccounts(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };
    fetchPlayers();
  }, []);

  const handleSubmit = async () => {
    if (!selectedPlayerId) {
      Alert.alert('Error', 'Please select a player account');
      return;
    }
    setIsLoading(true);
    try {
      const db = getFirestore(app);
      // Add teamId to user's teams array
      const userRef = doc(db, 'users', selectedPlayerId);
      const userSnap = await getDoc(userRef);
      const userData = userSnap.exists() ? userSnap.data() : {};
      const prevTeams = Array.isArray(userData.teams) ? userData.teams : [];
      if (!prevTeams.includes(teamId)) {
        await updateDoc(userRef, {
          teams: [...prevTeams, teamId]
        });
      }
      // Add player to team's players array
      const teamRef = doc(db, 'teams', teamId);
      const teamSnap = await getDoc(teamRef);
      const teamData = teamSnap.exists() ? teamSnap.data() : {};
      const prevPlayers = Array.isArray(teamData.players) ? teamData.players : [];
      if (!prevPlayers.includes(selectedPlayerId)) {
        await updateDoc(teamRef, {
          players: [...prevPlayers, selectedPlayerId]
        });
      }
      setIsLoading(false);
      router.replace(`/team-details?id=${teamId}`);
    } catch (error) {
      setIsLoading(false);
      Alert.alert('Error', 'Failed to add player to team. Please try again.');
      console.error('Error adding player to team:', error);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <ArrowLeft size={24} color={Colors.neutral[800]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Register Player</Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <Card style={styles.formCard}>
            <Text style={styles.sectionTitle}>Add Player to Team</Text>
            <Text style={styles.inputLabel}>Select Player Account</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={selectedPlayerId}
                onValueChange={setSelectedPlayerId}
                style={styles.picker}
              >
                <Picker.Item label="Select player" value="" />
                {playerAccounts.map(player => {
                  const name = player.fullName || player.username || player.email || player.id;
                  return (
                    <Picker.Item key={player.id} label={`${name} (${player.email || player.id})`} value={player.id} />
                  );
                })}
              </Picker>
            </View>
            {selectedPlayerId ? (
              <View style={{ marginTop: 16 }}>
                {/* Display player info from user account */}
                {(() => {
                  const player = playerAccounts.find(p => p.id === selectedPlayerId);
                  if (!player) return null;
                  const name = player.fullName || player.username || player.email || player.id;
                  return (
                    <View>
                      <Text style={styles.inputLabel}>Name: {name}</Text>
                      <Text style={styles.inputLabel}>Email: {player.email || '-'}</Text>
                      {player.dateOfBirth ? <Text style={styles.inputLabel}>DOB: {player.dateOfBirth}</Text> : null}
                      {player.nationality ? <Text style={styles.inputLabel}>Nationality: {player.nationality}</Text> : null}
                      {player.height ? <Text style={styles.inputLabel}>Height: {player.height} cm</Text> : null}
                      {player.weight ? <Text style={styles.inputLabel}>Weight: {player.weight} kg</Text> : null}
                      {player.position ? <Text style={styles.inputLabel}>Position: {player.position}</Text> : null}
                      {player.jerseyNumber ? <Text style={styles.inputLabel}>Jersey #: {player.jerseyNumber}</Text> : null}
                      {player.photoUrl ? (
                        <Image source={{ uri: player.photoUrl }} style={styles.playerImage} />
                      ) : null}
                    </View>
                  );
                })()}
              </View>
            ) : null}
            <Button
              title="Add Player to Team"
              variant="primary"
              size="large"
              style={styles.submitButton}
              loading={isLoading}
              onPress={handleSubmit}
              disabled={!selectedPlayerId}
            />
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral[50],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[200],
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: Colors.neutral[900],
  },
  keyboardAvoidView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  formCard: {
    padding: 24,
  },
  photoUploadContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  photoPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.neutral[200],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    overflow: 'hidden',
  },
  playerImage: {
    width: '100%',
    height: '100%',
  },
  photoButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  photoButton: {
    marginHorizontal: 8,
  },
  sectionTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: Colors.neutral[900],
    marginBottom: 16,
    marginTop: 8,
  },
  rowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
  inputLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: Colors.neutral[700],
    marginBottom: 8,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: Colors.neutral[300],
    borderRadius: 8,
    paddingHorizontal: 16,
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    color: Colors.neutral[900],
    backgroundColor: 'white',
    marginBottom: 16,
  },
  iconInput: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    borderWidth: 1,
    borderColor: Colors.neutral[300],
    borderRadius: 8,
    paddingHorizontal: 16,
    backgroundColor: 'white',
    marginBottom: 16,
  },
  inputIcon: {
    marginRight: 12,
  },
  inputWithIcon: {
    flex: 1,
    height: 50,
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    color: Colors.neutral[900],
  },
  dropdownButton: {
    marginBottom: 16,
  },
  dropdownText: {
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    color: Colors.neutral[900],
  },
  dropdownPlaceholder: {
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    color: Colors.neutral[400],
  },
  dropdownList: {
    borderWidth: 1,
    borderColor: Colors.neutral[300],
    borderRadius: 8,
    backgroundColor: 'white',
    marginTop: -16,
    marginBottom: 16,
    maxHeight: 200,
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[200],
  },
  dropdownItemText: {
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    color: Colors.neutral[900],
  },
  submitButton: {
    marginTop: 16,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: Colors.neutral[300],
    borderRadius: 8,
    backgroundColor: 'white',
    marginBottom: 16,
  },
  picker: {
    width: '100%',
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: Colors.neutral[900],
    backgroundColor: 'white',
    borderRadius: 8,
  },
});
