import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Image, ScrollView, TouchableOpacity, Alert, ActivityIndicator, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Colors } from '@/constants/Colors';
import { ArrowLeft, Users, Trophy, Calendar, Mail, Phone, Edit } from 'lucide-react-native';
import { getFirestore, doc, getDoc, collection, query, where, getDocs, updateDoc } from 'firebase/firestore';
import { app } from '@/utils/firebase';
import { getCurrentUserRole } from '@/utils/firebase';

export default function TeamDetailsScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [team, setTeam] = useState<any | null>(null);
  const [players, setPlayers] = useState<any[]>([]);
  const [role, setRole] = useState<string | null>(null);
  const [expandedPlayerId, setExpandedPlayerId] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editFields, setEditFields] = useState<any>({});
  const teamId = params.id as string;

  // Load team and players data from Firestore
  useEffect(() => {
    const loadTeamData = async () => {
      try {
        setIsLoading(true);
        const db = getFirestore(app);
        // Fetch team data from Firestore
        const teamDoc = await getDoc(doc(db, 'teams', teamId));
        if (teamDoc.exists()) {
          type TeamData = {
            id: string;
            players?: string[];
            name?: string;
            division?: string;
            wins?: number;
            losses?: number;
            createdAt?: number | string | Date;
            updatedAt?: number | string | Date;
            coach?: string;
            manager?: string;
            logoUrl?: string;
            contactEmail?: string;
            contactPhone?: string;
            [key: string]: any;
          };
          const teamData: TeamData = { id: teamDoc.id, ...teamDoc.data() };
          setTeam(teamData);
          // Fetch player user info for each player ID in team.players (handle >10 with batching)
          if (Array.isArray(teamData.players) && teamData.players.length > 0) {
            const usersCol = collection(db, 'users');
            const playerIds = teamData.players;
            let playersList: any[] = [];
            for (let i = 0; i < playerIds.length; i += 10) {
              const batchIds = playerIds.slice(i, i + 10);
              const q = query(usersCol, where('__name__', 'in', batchIds));
              const usersSnapshot = await getDocs(q);
              playersList = playersList.concat(usersSnapshot.docs.map(docSnap => ({ id: docSnap.id, ...docSnap.data() })));
            }
            setPlayers(playersList);
          } else {
            setPlayers([]);
          }
        } else {
          setTeam(null);
        }
        setIsLoading(false);
      } catch (error) {
        console.error('Error loading team data:', error);
        setIsLoading(false);
      }
    };
    loadTeamData();
  }, [teamId]);

  useEffect(() => {
    (async () => {
      const r = await getCurrentUserRole();
      setRole(r);
    })();
  }, []);
  
  if (isLoading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <ArrowLeft size={24} color={Colors.neutral[800]} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Team Details</Text>
          <View style={{ width: 24 }} />
        </View>
        
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary[500]} />
          <Text style={styles.loadingText}>Loading team details...</Text>
        </View>
      </View>
    );
  }
  
  if (!team) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <ArrowLeft size={24} color={Colors.neutral[800]} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Team Details</Text>
          <View style={{ width: 24 }} />
        </View>
        
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Team not found</Text>
          <Button
            title="Go Back"
            variant="primary"
            size="small"
            style={styles.errorButton}
            onPress={() => router.back()}
          />
        </View>
      </View>
    );
  }
  
  // When entering edit mode, initialize editFields
  const handleEditTeam = () => {
    if (role === 'Admin' || role === 'Coach') {
      setEditFields({
        name: team?.name || '',
        division: team?.division || '',
        coach: team?.coach || '',
        manager: team?.manager || '',
        contactEmail: team?.contactEmail || '',
        contactPhone: team?.contactPhone || '',
      });
      setEditMode(true);
    } else {
      router.push(`/team-edit?id=${teamId}`);
    }
  };

  const handleCancelEdit = () => {
    setEditMode(false);
    setEditFields({});
  };

  const handleFieldChange = (field: string, value: string) => {
    setEditFields((prev: any) => ({ ...prev, [field]: value }));
  };

  const handleSaveEdit = async () => {
    // Basic validation (name, division, coach, contactEmail required)
    if (!editFields.name || !editFields.division || !editFields.coach || !editFields.contactEmail) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }
    try {
      const db = getFirestore(app);
      await updateDoc(doc(db, 'teams', teamId), {
        name: editFields.name,
        division: editFields.division,
        coach: editFields.coach,
        manager: editFields.manager,
        contactEmail: editFields.contactEmail,
        contactPhone: editFields.contactPhone,
        updatedAt: Date.now(),
      });
      setTeam((prev: any) => ({ ...prev, ...editFields, updatedAt: Date.now() }));
      setEditMode(false);
      Alert.alert('Success', 'Team details updated.');
    } catch (error) {
      Alert.alert('Error', 'Failed to update team.');
    }
  };

  const handleAddPlayer = () => {
    router.push(`/player-registration?teamId=${teamId}`);
  };

  const handleManagePlayers = () => {
    router.push(`/player-management?teamId=${teamId}`);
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
        <Text style={styles.headerTitle}>Team Details</Text>
        {(role === 'Admin' || role === 'Coach') && !editMode && (
          <TouchableOpacity onPress={handleEditTeam}>
            <Edit size={24} color={Colors.primary[600]} />
          </TouchableOpacity>
        )}
        {/* No Save/Cancel in header */}
      </View>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.teamHeader}>
          <Image source={{ uri: team.logoUrl || undefined }} style={styles.teamLogo} />
          <View style={styles.teamTitleContainer}>
            {editMode ? (
              <TextInput
                style={[styles.teamName, styles.input]}
                value={editFields.name}
                onChangeText={val => handleFieldChange('name', val)}
                placeholder="Team Name"
              />
            ) : (
              <Text style={styles.teamName}>{team.name}</Text>
            )}
            <View style={styles.divisionBadge}>
              {editMode ? (
                <TextInput
                  style={[styles.divisionText, styles.input]}
                  value={editFields.division}
                  onChangeText={val => handleFieldChange('division', val)}
                  placeholder="Division"
                />
              ) : (
                <Text style={styles.divisionText}>{team.division}</Text>
              )}
            </View>
          </View>
        </View>
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{players.length}</Text>
            <Text style={styles.statLabel}>Players</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{team.wins}</Text>
            <Text style={styles.statLabel}>Wins</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{team.losses}</Text>
            <Text style={styles.statLabel}>Losses</Text>
          </View>
        </View>
        <Card style={styles.infoCard}>
          <Text style={styles.sectionTitle}>Team Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Created</Text>
            <Text style={styles.infoValue}>{new Date(team.createdAt).toLocaleDateString()}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Last Updated</Text>
            <Text style={styles.infoValue}>{new Date(team.updatedAt).toLocaleDateString()}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Coach</Text>
            {editMode ? (
              <TextInput
                style={[styles.infoValue, styles.input]}
                value={editFields.coach}
                onChangeText={val => handleFieldChange('coach', val)}
                placeholder="Coach"
              />
            ) : (
              <Text style={styles.infoValue}>{team.coach}</Text>
            )}
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Manager</Text>
            {editMode ? (
              <TextInput
                style={[styles.infoValue, styles.input]}
                value={editFields.manager}
                onChangeText={val => handleFieldChange('manager', val)}
                placeholder="Manager"
              />
            ) : (
              <Text style={styles.infoValue}>{team.manager}</Text>
            )}
          </View>
        </Card>
        <Card style={styles.infoCard}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          <View style={styles.contactRow}>
            <Mail size={20} color={Colors.primary[600]} style={styles.contactIcon} />
            {editMode ? (
              <TextInput
                style={[styles.contactText, styles.input]}
                value={editFields.contactEmail}
                onChangeText={val => handleFieldChange('contactEmail', val)}
                placeholder="Email"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            ) : (
              <Text style={styles.contactText}>{team.contactEmail}</Text>
            )}
          </View>
          <View style={styles.contactRow}>
            <Phone size={20} color={Colors.primary[600]} style={styles.contactIcon} />
            {editMode ? (
              <TextInput
                style={[styles.contactText, styles.input]}
                value={editFields.contactPhone}
                onChangeText={val => handleFieldChange('contactPhone', val)}
                placeholder="Phone"
                keyboardType="phone-pad"
              />
            ) : (
              <Text style={styles.contactText}>{team.contactPhone}</Text>
            )}
          </View>
        </Card>
        {editMode && (
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 16 }}>
            <Button title="Save" size="small" style={{ marginRight: 8 }} onPress={handleSaveEdit} />
            <Button title="Cancel" size="small" variant="outline" onPress={handleCancelEdit} />
          </View>
        )}
        <Card style={styles.infoCard}>
          <View style={styles.playersSectionHeader}>
            <Text style={styles.sectionTitle}>Players</Text>
            {role !== 'Player' && !editMode && (
              <View style={styles.playerButtons}>
                <Button
                  title="Add Player"
                  variant="outline"
                  size="small"
                  style={styles.addPlayerButton}
                  onPress={handleAddPlayer}
                />
                <Button
                  title="Manage"
                  variant="primary"
                  size="small"
                  onPress={handleManagePlayers}
                />
              </View>
            )}
          </View>
          {players.length === 0 ? (
            <Text style={styles.noPlayersText}>No players added to this team yet</Text>
          ) : (
            players.map((player) => {
              const name = player.fullName || player.username || player.email || player.id;
              const isExpanded = expandedPlayerId === player.id;
              return (
                <View key={player.id}>
                  <TouchableOpacity
                    style={styles.playerRow}
                    onPress={() => setExpandedPlayerId(isExpanded ? null : player.id)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.playerNumberContainer}>
                      <Text style={styles.playerNumber}>{player.jerseyNumber || ''}</Text>
                    </View>
                    <View style={styles.playerInfo}>
                      <Text style={styles.playerName}>{name}</Text>
                      <Text style={styles.playerPosition}>{player.position || ''}</Text>
                    </View>
                  </TouchableOpacity>
                  {isExpanded && (
                    <View style={{ backgroundColor: Colors.neutral[100], padding: 12, borderRadius: 8, marginBottom: 8, marginLeft: 48 }}>
                      {player.photoUrl && (
                        <Image source={{ uri: player.photoUrl }} style={{ width: 60, height: 60, borderRadius: 30, marginBottom: 8 }} />
                      )}
                      <Text style={styles.playerDetailText}>Full Name: {player.fullName || '-'}</Text>
                      <Text style={styles.playerDetailText}>Username: {player.username || '-'}</Text>
                      <Text style={styles.playerDetailText}>Email: {player.email || '-'}</Text>
                      <Text style={styles.playerDetailText}>Phone: {player.phone || '-'}</Text>
                      <Text style={styles.playerDetailText}>Date of Birth: {player.dateOfBirth || '-'}</Text>
                      <Text style={styles.playerDetailText}>Jersey Number: {player.jerseyNumber || '-'}</Text>
                      <Text style={styles.playerDetailText}>Position: {player.position || '-'}</Text>
                      <Text style={styles.playerDetailText}>Nationality: {player.nationality || '-'}</Text>
                      <Text style={styles.playerDetailText}>Height: {player.height || '-'}</Text>
                      <Text style={styles.playerDetailText}>Weight: {player.weight || '-'}</Text>
                    </View>
                  )}
                </View>
              );
            })
          )}
        </Card>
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
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  teamHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  teamLogo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 16,
  },
  teamTitleContainer: {
    flex: 1,
  },
  teamName: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 22,
    color: Colors.neutral[900],
    marginBottom: 8,
  },
  divisionBadge: {
    backgroundColor: Colors.primary[100],
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  divisionText: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: Colors.primary[700],
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 24,
    color: Colors.neutral[900],
  },
  statLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: Colors.neutral[600],
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: '80%',
    backgroundColor: Colors.neutral[200],
    alignSelf: 'center',
  },
  infoCard: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: Colors.neutral[900],
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[100],
  },
  infoLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: 16,
    color: Colors.neutral[600],
  },
  infoValue: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
    color: Colors.neutral[900],
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  contactIcon: {
    marginRight: 12,
  },
  contactText: {
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    color: Colors.neutral[900],
  },
  playersSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  playerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addPlayerButton: {
    marginRight: 8,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[100],
  },
  playerNumberContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  playerNumber: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 16,
    color: 'white',
  },
  playerInfo: {
    flex: 1,
  },
  playerName: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
    color: Colors.neutral[900],
  },
  playerPosition: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: Colors.neutral[600],
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  errorText: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: Colors.neutral[900],
    marginBottom: 16,
  },
  errorButton: {
    minWidth: 120,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontFamily: 'Inter-Medium',
    fontSize: 16,
    color: Colors.neutral[600],
    marginTop: 16,
  },
  noPlayersText: {
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    color: Colors.neutral[600],
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 16,
  },
  playerDetailText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: Colors.neutral[800],
    marginBottom: 2,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.neutral[300],
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    color: Colors.neutral[900],
    marginTop: 4,
  },
});
