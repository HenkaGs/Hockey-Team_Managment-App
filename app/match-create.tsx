import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TextInput, Alert, ActivityIndicator, Pressable, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/common/Button';
import { Colors } from '@/constants/Colors';
import { ChevronLeft, MapPin } from 'lucide-react-native';
import { getFirestore, collection, addDoc, getDocs } from 'firebase/firestore';
import { app, getCurrentUserRole } from '@/utils/firebase';
import { Picker } from '@react-native-picker/picker';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { format } from 'date-fns';

export default function MatchCreateScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState<Date | null>(null);
  const [time, setTime] = useState<Date | null>(null);
  const [location, setLocation] = useState('');
  const [homeTeam, setHomeTeam] = useState('');
  const [awayTeam, setAwayTeam] = useState('');
  const [division, setDivision] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [teams, setTeams] = useState<any[]>([]);
  const [role, setRole] = useState<string | null>(null);
  const [isDatePickerVisible, setDatePickerVisible] = useState(false);
  const [isTimePickerVisible, setTimePickerVisible] = useState(false);

  React.useEffect(() => {
    const fetchTeams = async () => {
      try {
        const db = getFirestore(app);
        const teamsSnapshot = await getDocs(collection(db, 'teams'));
        const allTeams = teamsSnapshot.docs.map(docSnap => {
          const data = docSnap.data();
          return { id: docSnap.id, ...data };
        });
        setTeams(allTeams);
      } catch (error) {
        console.error('Error fetching teams:', error);
      }
    };
    fetchTeams();
  }, []);

  React.useEffect(() => {
    (async () => {
      const r = await getCurrentUserRole();
      setRole(r);
    })();
  }, []);

  const handleDateConfirm = (selectedDate: Date) => {
    setDate(selectedDate);
    setDatePickerVisible(false);
  };

  const handleTimeConfirm = (selectedTime: Date) => {
    setTime(selectedTime);
    setTimePickerVisible(false);
  };

  const handleSubmit = async () => {
    if (role !== 'Admin' && role !== 'Coach') {
      Alert.alert('Permission Denied', 'Only admins and coaches can create matches.');
      return;
    }
    if (!date || !time || !location.trim() || !homeTeam || !awayTeam || !division.trim()) {
      Alert.alert('Missing Information', 'Please fill in all fields');
      return;
    }
    if (homeTeam === awayTeam) {
      Alert.alert('Invalid Teams', 'Home and away teams must be different.');
      return;
    }
    try {
      setLoading(true);
      // Combine date and time into a single Date object
      const matchDateTime = new Date(date);
      matchDateTime.setHours(time.getHours());
      matchDateTime.setMinutes(time.getMinutes());
      matchDateTime.setSeconds(0);
      matchDateTime.setMilliseconds(0);
      const db = getFirestore(app);
      await addDoc(collection(db, 'matches'), {
        date: matchDateTime.toISOString(),
        location,
        homeTeam: teams.find(t => t.id === homeTeam),
        awayTeam: teams.find(t => t.id === awayTeam),
        division,
        imageUrl,
        status: 'upcoming',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      Alert.alert('Success', 'Match has been created successfully!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error) {
      console.error('Error creating match:', error);
      Alert.alert('Error', 'Failed to create match. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft size={24} color={Colors.neutral[800]} />
        </Pressable>
        <Text style={styles.headerTitle}>Create Match</Text>
      </View>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Date</Text>
          <Pressable onPress={() => setDatePickerVisible(true)} style={styles.input}>
            <Text style={{ color: date ? Colors.neutral[900] : Colors.neutral[400] }}>
              {date ? format(date, 'dd MMM yyyy') : 'Select date'}
            </Text>
          </Pressable>
          <DateTimePickerModal
            isVisible={isDatePickerVisible}
            mode="date"
            onConfirm={handleDateConfirm}
            onCancel={() => setDatePickerVisible(false)}
          />
        </View>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Time</Text>
          <Pressable onPress={() => setTimePickerVisible(true)} style={styles.input}>
            <Text style={{ color: time ? Colors.neutral[900] : Colors.neutral[400] }}>
              {time ? format(time, 'HH:mm') : 'Select time'}
            </Text>
          </Pressable>
          <DateTimePickerModal
            isVisible={isTimePickerVisible}
            mode="time"
            onConfirm={handleTimeConfirm}
            onCancel={() => setTimePickerVisible(false)}
          />
        </View>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Location</Text>
          <View style={styles.inputWithIcon}>
            <MapPin size={20} color={Colors.neutral[500]} style={styles.inputIcon} />
            <TextInput
              style={styles.iconInput}
              value={location}
              onChangeText={setLocation}
              placeholder="Enter match location"
              placeholderTextColor={Colors.neutral[400]}
            />
          </View>
        </View>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Home Team</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={homeTeam}
              onValueChange={itemValue => setHomeTeam(itemValue)}
              style={styles.picker}
            >
              <Picker.Item label="Select home team" value="" />
              {teams.map(team => (
                <Picker.Item key={team.id} label={`${team.name} (${team.division})`} value={team.id} />
              ))}
            </Picker>
          </View>
        </View>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Away Team</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={awayTeam}
              onValueChange={itemValue => setAwayTeam(itemValue)}
              style={styles.picker}
            >
              <Picker.Item label="Select away team" value="" />
              {teams.map(team => (
                <Picker.Item key={team.id} label={`${team.name} (${team.division})`} value={team.id} />
              ))}
            </Picker>
          </View>
        </View>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Division</Text>
          <TextInput
            style={styles.input}
            value={division}
            onChangeText={setDivision}
            placeholder="e.g. Men's Premier, Women's Premier, Junior Girls"
            placeholderTextColor={Colors.neutral[400]}
          />
        </View>
        <Button
          title={loading ? 'Creating Match...' : 'Create Match'}
          onPress={handleSubmit}
          disabled={loading}
          style={styles.submitButton}
        />
        {loading && (
          <ActivityIndicator size="large" color={Colors.primary[500]} style={styles.loadingIndicator} />
        )}
      </ScrollView>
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
    padding: 16,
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
    marginLeft: 12,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontFamily: 'Inter-Medium',
    fontSize: 16,
    color: Colors.neutral[800],
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.neutral[300],
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
    fontFamily: 'Inter-Regular',
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.neutral[300],
    borderRadius: 8,
    backgroundColor: 'white',
    paddingHorizontal: 8,
  },
  inputIcon: {
    marginRight: 8,
  },
  iconInput: {
    flex: 1,
    fontSize: 16,
    padding: 12,
    fontFamily: 'Inter-Regular',
    color: Colors.neutral[900],
  },
  submitButton: {
    marginTop: 24,
  },
  loadingIndicator: {
    marginTop: 16,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: Colors.neutral[300],
    borderRadius: 8,
    backgroundColor: 'white',
  },
  picker: {
    width: '100%',
    padding: 12,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: Colors.neutral[900],
    backgroundColor: 'white',
    borderRadius: 8,
  },
});
