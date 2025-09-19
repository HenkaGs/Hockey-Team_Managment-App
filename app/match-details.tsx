import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, Image, ScrollView, TouchableOpacity, Alert, ActivityIndicator, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Colors } from '@/constants/Colors';
import { Calendar, MapPin, Trash2 } from 'lucide-react-native';
import { getFirestore, doc, getDoc, deleteDoc, updateDoc, collection, getDocs } from 'firebase/firestore';
import { app } from '@/utils/firebase';
import { getCurrentUserRole } from '@/utils/firebase';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { Picker } from '@react-native-picker/picker';

const DIVISION_OPTIONS = [
  "Men's Premier",
  "Women's Premier",
  "Men's First Division",
  "Women's First Division",
  "Junior Boys",
  "Junior Girls"
];

interface TeamInfo {
  name: string;
  division?: string;
  logoUrl?: string;
  score?: number;
}

interface Match {
  id: string;
  date: string;
  time: string;
  location: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  summary?: string;
  homeTeam: TeamInfo;
  awayTeam: TeamInfo;
}

export default function MatchDetailsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams();
  const matchId = params.id as string;
  const [match, setMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);

  // Local editable state for match fields
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [status, setStatus] = useState('scheduled');
  const [summary, setSummary] = useState('');
  const [homeTeam, setHomeTeam] = useState<any>({ name: '', division: '', logoUrl: '', score: '' });
  const [awayTeam, setAwayTeam] = useState<any>({ name: '', division: '', logoUrl: '', score: '' });
  const [teams, setTeams] = useState<any[]>([]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [dateObj, setDateObj] = useState<Date | null>(null);
  const [timeObj, setTimeObj] = useState<Date | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const db = getFirestore(app);
      const matchDoc = await getDoc(doc(db, 'matches', matchId));
      if (matchDoc.exists()) {
        const data = { id: matchDoc.id, ...matchDoc.data() } as Match;
        setMatch(data);
        setDate(data.date || '');
        setTime(data.time || '');
        setLocation(data.location || '');
        setStatus(data.status || 'scheduled');
        setSummary(data.summary || '');
        setHomeTeam({
          name: data.homeTeam?.name || '',
          division: data.homeTeam?.division || '',
          logoUrl: data.homeTeam?.logoUrl || '',
          score: data.homeTeam?.score?.toString() || '',
        });
        setAwayTeam({
          name: data.awayTeam?.name || '',
          division: data.awayTeam?.division || '',
          logoUrl: data.awayTeam?.logoUrl || '',
          score: data.awayTeam?.score?.toString() || '',
        });
        if (data.date) {
          const d = new Date(data.date);
          setDateObj(d);
          setTimeObj(d);
        }
      } else {
        setMatch(null);
      }
      setRole(await getCurrentUserRole());
      setLoading(false);
    })();
  }, [matchId]);

  useEffect(() => {
    // Fetch teams for pickers (match-create compatible)
    const fetchTeams = async () => {
      try {
        const db = getFirestore(app);
        const teamsSnapshot = await getDocs(collection(db, 'teams'));
        const teamList = teamsSnapshot.docs.map(docSnap => ({ id: docSnap.id, ...docSnap.data() }));
        setTeams(teamList);
      } catch (err) {
        setTeams([]);
      }
    };
    fetchTeams();
  }, []);

  const handleDelete = async () => {
    Alert.alert('Delete Match', 'Are you sure you want to delete this match?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            const db = getFirestore(app);
            await deleteDoc(doc(db, 'matches', matchId));
            Alert.alert('Match deleted');
            router.back();
          } catch (error) {
            Alert.alert('Error', 'Failed to delete match.');
          }
        }
      }
    ]);
  };

  const handleSave = async () => {
    // Validate and prepare update object
    if (!date || !time || !location || !homeTeam.name || !awayTeam.name) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }
    const updateData: any = {
      date,
      time,
      location,
      status,
      summary: status === 'completed' ? summary : '',
      homeTeam: {
        ...homeTeam,
        score: status === 'completed' ? Number(homeTeam.score) : undefined,
      },
      awayTeam: {
        ...awayTeam,
        score: status === 'completed' ? Number(awayTeam.score) : undefined,
      },
    };
    // Remove score if not completed
    if (status !== 'completed') {
      delete updateData.homeTeam.score;
      delete updateData.awayTeam.score;
    }
    try {
      const db = getFirestore(app);
      await updateDoc(doc(db, 'matches', matchId), updateData);
      Alert.alert('Match updated');
      setMatch((prev: any) => ({ ...prev, ...updateData }));
    } catch (error) {
      Alert.alert('Error', 'Failed to update match.');
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top, justifyContent: 'center', alignItems: 'center' }]}> 
        <ActivityIndicator size="large" color={Colors.primary[500]} />
      </View>
    );
  }

  if (!match) {
    return (
      <View style={[styles.container, { paddingTop: insets.top, justifyContent: 'center', alignItems: 'center' }]}> 
        <Text style={styles.headerTitle}>Match not found</Text>
        <Button title="Go Back" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: Colors.neutral[50], paddingTop: insets.top }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 120 }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={{ fontSize: 18, color: Colors.primary[600] }}>{'< Back'}</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Match Details</Text>
          {role && (role.toLowerCase() === 'admin' || role.toLowerCase() === 'coach') && !editMode && (
            <TouchableOpacity onPress={() => setEditMode(true)} style={styles.editButton}>
              <Text style={{ color: Colors.primary[700], fontFamily: 'Inter-Medium' }}>Edit</Text>
            </TouchableOpacity>
          )}
          {role && (role.toLowerCase() === 'admin' || role.toLowerCase() === 'coach') && editMode && (
            <TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
              <Trash2 size={24} color={Colors.error[600]} />
            </TouchableOpacity>
          )}
        </View>
        <Card style={styles.card}>
          {/* Always show read-only match details in the card */}
          <View style={styles.matchHeader}>
            <View style={styles.matchDateContainer}>
              <Calendar size={16} color={Colors.neutral[600]} style={styles.calendarIcon} />
              <Text style={styles.matchDate}>{dateObj ? dateObj.toLocaleDateString() : match.date}</Text>
            </View>
            <View style={styles.locationContainer}>
              <MapPin size={16} color={Colors.neutral[600]} style={styles.locationIcon} />
              <Text style={styles.locationText}>{match.location}</Text>
            </View>
          </View>
          <View style={styles.teamsContainer}>
            <View style={styles.teamColumn}>
              {match.homeTeam?.logoUrl ? (
                <Image source={{ uri: match.homeTeam.logoUrl }} style={styles.teamLogo} />
              ) : null}
              <Text style={styles.teamName}>{match.homeTeam?.name}</Text>
              <Text style={styles.teamDivision}>{match.homeTeam?.division}</Text>
            </View>
            <View style={styles.scoreContainer}>
              <Text style={styles.vsText}>VS</Text>
              <Text style={styles.matchTime}>{dateObj ? dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : match.time}</Text>
              {/* Show status instead of division */}
              <Text style={styles.matchTime}>{match.status.charAt(0).toUpperCase() + match.status.slice(1)}</Text>
              {/* Always show both scores, even if not completed */}
              <View style={styles.scoreRow}>
                <Text style={styles.scoreText}>{match.homeTeam?.score !== undefined ? match.homeTeam.score : '-'}</Text>
                <Text style={styles.scoreDivider}>:</Text>
                <Text style={styles.scoreText}>{match.awayTeam?.score !== undefined ? match.awayTeam.score : '-'}</Text>
              </View>
            </View>
            <View style={styles.teamColumn}>
              {match.awayTeam?.logoUrl ? (
                <Image source={{ uri: match.awayTeam.logoUrl }} style={styles.teamLogo} />
              ) : null}
              <Text style={styles.teamName}>{match.awayTeam?.name}</Text>
              <Text style={styles.teamDivision}>{match.awayTeam?.division}</Text>
            </View>
          </View>
          {match.status === 'completed' && match.summary && (
            <View style={styles.matchSummary}>
              <Text style={styles.summaryText}>{match.summary}</Text>
            </View>
          )}
        </Card>
        {/* Show edit form below the card if in editMode and user is Admin/Coach */}
        {role && (role.toLowerCase() === 'admin' || role.toLowerCase() === 'coach') && editMode && (
          <View style={{ marginTop: 24, backgroundColor: '#fff', borderRadius: 12, padding: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 }}>
            <Text style={{ fontFamily: 'Poppins-SemiBold', fontSize: 18, marginBottom: 16, color: Colors.neutral[900] }}>Edit Match</Text>
            {/* Date Picker */}
            <TouchableOpacity onPress={() => setShowDatePicker(true)}>
              <TextInput
                style={styles.input}
                value={dateObj ? dateObj.toLocaleDateString() : date}
                placeholder="Date"
                editable={false}
                pointerEvents="none"
              />
            </TouchableOpacity>
            <DateTimePickerModal
              isVisible={showDatePicker}
              mode="date"
              date={dateObj || new Date()}
              onConfirm={d => { setShowDatePicker(false); setDateObj(d); setDate(d.toISOString()); }}
              onCancel={() => setShowDatePicker(false)}
            />
            {/* Time Picker */}
            <TouchableOpacity onPress={() => setShowTimePicker(true)}>
              <TextInput
                style={styles.input}
                value={timeObj ? timeObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : time}
                placeholder="Time"
                editable={false}
                pointerEvents="none"
              />
            </TouchableOpacity>
            <DateTimePickerModal
              isVisible={showTimePicker}
              mode="time"
              date={timeObj || new Date()}
              onConfirm={t => { setShowTimePicker(false); setTimeObj(t); setTime(t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })); }}
              onCancel={() => setShowTimePicker(false)}
            />
            <TextInput
              style={styles.input}
              value={location}
              onChangeText={setLocation}
              placeholder="Location"
            />
            <Text style={{ fontFamily: 'Inter-Regular', fontSize: 14, color: Colors.neutral[700], marginBottom: 8 }}>Status</Text>
            <View style={{ flexDirection: 'row', marginBottom: 16 }}>
              {['scheduled', 'live', 'completed', 'cancelled'].map(s => (
                <TouchableOpacity
                  key={s}
                  style={{
                    backgroundColor: status === s ? Colors.primary[100] : Colors.neutral[200],
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderRadius: 6,
                    marginRight: 8,
                  }}
                  onPress={() => setStatus(s)}
                >
                  <Text style={{ color: Colors.primary[700], fontFamily: 'Inter-Medium' }}>{s.charAt(0).toUpperCase() + s.slice(1)}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {/* Home Team Picker */}
            <Text style={{ fontFamily: 'Inter-Regular', fontSize: 14, color: Colors.neutral[700], marginBottom: 4 }}>Home Team</Text>
            <View style={{ borderWidth: 1, borderColor: Colors.neutral[300], borderRadius: 8, marginBottom: 16 }}>
              <Picker
                selectedValue={homeTeam.id || ''}
                onValueChange={val => {
                  const team = teams.find(t => t.id === val);
                  setHomeTeam(team ? { ...team, score: homeTeam.score } : { name: '', division: '', logoUrl: '', score: '' });
                  // If away team is the same, clear away team
                  if (awayTeam.id === val) setAwayTeam({ name: '', division: '', logoUrl: '', score: '' });
                }}
              >
                <Picker.Item label="Select home team" value="" />
                {teams
                  .filter(team => !awayTeam.id || team.id !== awayTeam.id)
                  .map(team => (
                    <Picker.Item key={team.id} label={`${team.name} (${team.division})`} value={team.id} />
                  ))}
              </Picker>
            </View>
            <TextInput
              style={styles.input}
              value={homeTeam.score}
              onChangeText={val => setHomeTeam((prev: any) => ({ ...prev, score: val.replace(/[^0-9]/g, '') }))}
              placeholder="Home Score"
              keyboardType="numeric"
            />
            {/* Away Team Picker */}
            <Text style={{ fontFamily: 'Inter-Regular', fontSize: 14, color: Colors.neutral[700], marginBottom: 4 }}>Away Team</Text>
            <View style={{ borderWidth: 1, borderColor: Colors.neutral[300], borderRadius: 8, marginBottom: 16 }}>
              <Picker
                selectedValue={awayTeam.id || ''}
                onValueChange={val => {
                  const team = teams.find(t => t.id === val);
                  setAwayTeam(team ? { ...team, score: awayTeam.score } : { name: '', division: '', logoUrl: '', score: '' });
                  // If home team is the same, clear home team
                  if (homeTeam.id === val) setHomeTeam({ name: '', division: '', logoUrl: '', score: '' });
                }}
              >
                <Picker.Item label="Select away team" value="" />
                {teams
                  .filter(team => !homeTeam.id || team.id !== homeTeam.id)
                  .map(team => (
                    <Picker.Item key={team.id} label={`${team.name} (${team.division})`} value={team.id} />
                  ))}
              </Picker>
            </View>
            <TextInput
              style={styles.input}
              value={awayTeam.score}
              onChangeText={val => setAwayTeam((prev: any) => ({ ...prev, score: val.replace(/[^0-9]/g, '') }))}
              placeholder="Away Score"
              keyboardType="numeric"
            />
            {status === 'completed' && (
              <TextInput
                style={[styles.input, { minHeight: 60 }]}
                value={summary}
                onChangeText={setSummary}
                placeholder="Match Summary"
                multiline
              />
            )}
          </View>
        )}
      </ScrollView>
      {/* Sticky footer for Save/Cancel buttons in edit mode */}
      {role && (role.toLowerCase() === 'admin' || role.toLowerCase() === 'coach') && editMode && (
        <View style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: '#fff',
          flexDirection: 'row',
          justifyContent: 'flex-end',
          padding: 16,
          borderTopWidth: 1,
          borderTopColor: Colors.neutral[200],
          zIndex: 10,
        }}>
          <Button
            title="Cancel"
            style={[styles.editButton, { backgroundColor: Colors.neutral[200], marginRight: 12, marginTop: 0 }]}
            onPress={() => setEditMode(false)}
          />
          <Button
            title="Save Changes"
            style={[styles.editButton, { marginTop: 0 }]}
            onPress={async () => { await handleSave(); setEditMode(false); }}
          />
        </View>
      )}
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
    marginBottom: 16,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 20,
    color: Colors.neutral[900],
  },
  deleteButton: {
    padding: 4,
  },
  card: {
    padding: 16,
    marginBottom: 16,
  },
  matchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  matchDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  calendarIcon: {
    marginRight: 6,
  },
  matchDate: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: Colors.neutral[700],
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationIcon: {
    marginRight: 6,
  },
  locationText: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: Colors.neutral[700],
  },
  teamsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  teamColumn: {
    flex: 2,
    alignItems: 'center',
  },
  teamLogo: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 8,
  },
  teamName: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
    color: Colors.neutral[900],
    textAlign: 'center',
    marginBottom: 4,
  },
  teamDivision: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: Colors.neutral[600],
    textAlign: 'center',
  },
  scoreContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vsText: {
    fontFamily: 'Poppins-Bold',
    fontSize: 20,
    color: Colors.neutral[800],
    marginBottom: 4,
  },
  matchTime: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: Colors.neutral[600],
    marginBottom: 4,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  scoreText: {
    fontFamily: 'Poppins-Bold',
    fontSize: 20,
    color: Colors.neutral[900],
  },
  scoreDivider: {
    fontFamily: 'Poppins-Bold',
    fontSize: 20,
    color: Colors.neutral[400],
    marginHorizontal: 4,
  },
  matchSummary: {
    marginTop: 16,
    padding: 12,
    backgroundColor: Colors.neutral[50],
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary[500],
  },
  summaryText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: Colors.neutral[700],
    lineHeight: 20,
  },
  editButton: {
    marginTop: 16,
  },
  input: {
    height: 48,
    borderColor: Colors.neutral[300],
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: Colors.neutral[900],
  },
});
