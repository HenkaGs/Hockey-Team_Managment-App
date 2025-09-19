import React, { useState } from 'react';
import { StyleSheet, Text, View, Image, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Colors } from '@/constants/Colors';
import { ArrowLeft, Edit, Mail, Phone, Calendar, Flag, Ruler, Weight, Award, Trophy, Shirt } from 'lucide-react-native';

// Mock player data - in a real app, this would come from an API or database
const mockPlayers = [
  {
    id: '1',
    firstName: 'David',
    lastName: 'Miller',
    jerseyNumber: 7,
    position: 'Forward',
    dateOfBirth: '1995-06-15',
    nationality: 'Namibian',
    height: '178',
    weight: '75',
    email: 'david.miller@email.com',
    phone: '+264 81 123 4567',
    photoUrl: 'https://i.ibb.co/VQM8hRq/player1.png',
    teamId: '1',
    stats: {
      goals: 12,
      assists: 8,
      gamesPlayed: 15,
      yellowCards: 2,
      redCards: 0
    },
    bio: 'David Miller is a talented forward known for his speed and finishing ability. He joined the Windhoek Warriors in 2020 and has been a key player in the team\'s attacking lineup.',
    achievements: [
      'Top Scorer 2022/23 Season',
      'Player of the Month - March 2023',
      'National Team Selection - 2022'
    ]
  },
  {
    id: '2',
    firstName: 'James',
    lastName: 'Wilson',
    jerseyNumber: 10,
    position: 'Midfielder',
    dateOfBirth: '1993-09-22',
    nationality: 'Namibian',
    height: '182',
    weight: '78',
    email: 'james.wilson@email.com',
    phone: '+264 81 234 5678',
    photoUrl: 'https://i.ibb.co/Jnz3vVZ/player2.png',
    teamId: '1',
    stats: {
      goals: 5,
      assists: 14,
      gamesPlayed: 15,
      yellowCards: 1,
      redCards: 0
    },
    bio: 'James Wilson is a creative midfielder with excellent vision and passing ability. He is the team\'s playmaker and has been with the Windhoek Warriors since their founding.',
    achievements: [
      'Most Assists 2022/23 Season',
      'Team Captain - 2021 to Present',
      'National Team Selection - 2020-2023'
    ]
  },
  {
    id: '3',
    firstName: 'Robert',
    lastName: 'Brown',
    jerseyNumber: 4,
    position: 'Defender',
    dateOfBirth: '1994-03-10',
    nationality: 'Namibian',
    height: '185',
    weight: '82',
    email: 'robert.brown@email.com',
    phone: '+264 81 345 6789',
    photoUrl: 'https://i.ibb.co/bRvh9yC/player3.png',
    teamId: '1',
    stats: {
      goals: 1,
      assists: 3,
      gamesPlayed: 14,
      yellowCards: 3,
      redCards: 0
    },
    bio: 'Robert Brown is a solid defender known for his tackling ability and leadership at the back. He has been a consistent performer for the Windhoek Warriors defense.',
    achievements: [
      'Best Defender - 2021/22 Season',
      'Most Clean Sheets (Team) - 2022/23',
      'National Team Selection - 2021'
    ]
  },
  {
    id: '4',
    firstName: 'Thomas',
    lastName: 'Clark',
    jerseyNumber: 1,
    position: 'Goalkeeper',
    dateOfBirth: '1992-11-05',
    nationality: 'Namibian',
    height: '188',
    weight: '85',
    email: 'thomas.clark@email.com',
    phone: '+264 81 456 7890',
    photoUrl: 'https://i.ibb.co/qMQ7Tkh/player4.png',
    teamId: '1',
    stats: {
      cleanSheets: 6,
      saves: 45,
      gamesPlayed: 15,
      yellowCards: 0,
      redCards: 0
    },
    bio: 'Thomas Clark is an experienced goalkeeper with excellent reflexes and command of his area. He has been the first-choice goalkeeper for the Windhoek Warriors for the past three seasons.',
    achievements: [
      'Goalkeeper of the Year - 2022',
      'Most Clean Sheets - 2021/22 Season',
      'National Team Selection - 2020-2023'
    ]
  }
];

export default function PlayerProfileScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const playerId = params.id as string;
  
  // Get player data
  const player = mockPlayers.find(p => p.id === playerId);
  
  // Get team info
  const teams = [
    {
      id: '1',
      name: 'Windhoek Warriors',
      division: 'Men\'s Premier',
      logoUrl: 'https://i.ibb.co/YQfgMVK/windhoek-warriors.png',
    },
    {
      id: '2',
      name: 'Coastal Strikers',
      division: 'Women\'s Premier',
      logoUrl: 'https://i.ibb.co/LxGQTJq/coastal-strikers.png',
    }
  ];
  
  const team = player ? teams.find(t => t.id === player.teamId) : null;
  
  if (!player || !team) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <ArrowLeft size={24} color={Colors.neutral[800]} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Player Profile</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Player not found</Text>
          <Button 
            title="Go Back" 
            variant="primary" 
            onPress={() => router.back()}
            style={styles.errorButton}
          />
        </View>
      </View>
    );
  }
  
  const handleEditPlayer = () => {
    // In a real app, this would navigate to an edit screen
    Alert.alert('Edit Player', 'This would navigate to edit player screen');
  };
  
  const calculateAge = (dateOfBirth: string) => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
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
        <Text style={styles.headerTitle}>Player Profile</Text>
        <TouchableOpacity onPress={handleEditPlayer}>
          <Edit size={24} color={Colors.primary[600]} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.profileHeader}>
          <View style={styles.playerImageContainer}>
            {player.photoUrl ? (
              <Image source={{ uri: player.photoUrl }} style={styles.playerImage} />
            ) : (
              <View style={styles.playerImagePlaceholder}>
                <Shirt size={40} color={Colors.neutral[400]} />
              </View>
            )}
            <View style={styles.jerseyNumberBadge}>
              <Text style={styles.jerseyNumberText}>{player.jerseyNumber}</Text>
            </View>
          </View>
          
          <Text style={styles.playerName}>{player.firstName} {player.lastName}</Text>
          <Text style={styles.playerPosition}>{player.position}</Text>
          
          <View style={styles.teamBadge}>
            <Image source={{ uri: team.logoUrl }} style={styles.teamLogo} />
            <Text style={styles.teamName}>{team.name}</Text>
          </View>
        </View>
        
        <Card style={styles.bioCard}>
          <Text style={styles.sectionTitle}>Biography</Text>
          <Text style={styles.bioText}>{player.bio}</Text>
        </Card>
        
        <Card style={styles.statsCard}>
          <Text style={styles.sectionTitle}>Season Statistics</Text>
          
          <View style={styles.statsGrid}>
            {'goals' in player.stats && (
              <View style={styles.statItem}>
                <View style={styles.statIconContainer}>
                  <Trophy size={20} color={Colors.primary[500]} />
                </View>
                <Text style={styles.statValue}>{player.stats.goals}</Text>
                <Text style={styles.statLabel}>Goals</Text>
              </View>
            )}
            
            {'assists' in player.stats && (
              <View style={styles.statItem}>
                <View style={styles.statIconContainer}>
                  <Award size={20} color={Colors.primary[500]} />
                </View>
                <Text style={styles.statValue}>{player.stats.assists}</Text>
                <Text style={styles.statLabel}>Assists</Text>
              </View>
            )}
            
            {'cleanSheets' in player.stats && (
              <View style={styles.statItem}>
                <View style={styles.statIconContainer}>
                  <Trophy size={20} color={Colors.primary[500]} />
                </View>
                <Text style={styles.statValue}>{player.stats.cleanSheets}</Text>
                <Text style={styles.statLabel}>Clean Sheets</Text>
              </View>
            )}
            
            {'saves' in player.stats && (
              <View style={styles.statItem}>
                <View style={styles.statIconContainer}>
                  <Award size={20} color={Colors.primary[500]} />
                </View>
                <Text style={styles.statValue}>{player.stats.saves}</Text>
                <Text style={styles.statLabel}>Saves</Text>
              </View>
            )}
            
            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <Calendar size={20} color={Colors.primary[500]} />
              </View>
              <Text style={styles.statValue}>{player.stats.gamesPlayed}</Text>
              <Text style={styles.statLabel}>Games</Text>
            </View>
            
            {'yellowCards' in player.stats && (
              <View style={styles.statItem}>
                <View style={[styles.statIconContainer, { backgroundColor: Colors.warning[100] }]}>
                  <View style={styles.yellowCard} />
                </View>
                <Text style={styles.statValue}>{player.stats.yellowCards}</Text>
                <Text style={styles.statLabel}>Yellow Cards</Text>
              </View>
            )}
            
            {'redCards' in player.stats && (
              <View style={styles.statItem}>
                <View style={[styles.statIconContainer, { backgroundColor: Colors.error[100] }]}>
                  <View style={styles.redCard} />
                </View>
                <Text style={styles.statValue}>{player.stats.redCards}</Text>
                <Text style={styles.statLabel}>Red Cards</Text>
              </View>
            )}
          </View>
        </Card>
        
        <Card style={styles.infoCard}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          
          <View style={styles.infoRow}>
            <View style={styles.infoIconContainer}>
              <Calendar size={20} color={Colors.primary[500]} />
            </View>
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Date of Birth</Text>
              <Text style={styles.infoValue}>{player.dateOfBirth} ({calculateAge(player.dateOfBirth)} years)</Text>
            </View>
          </View>
          
          <View style={styles.infoRow}>
            <View style={styles.infoIconContainer}>
              <Flag size={20} color={Colors.primary[500]} />
            </View>
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Nationality</Text>
              <Text style={styles.infoValue}>{player.nationality}</Text>
            </View>
          </View>
          
          <View style={styles.infoRow}>
            <View style={styles.infoIconContainer}>
              <Ruler size={20} color={Colors.primary[500]} />
            </View>
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Height</Text>
              <Text style={styles.infoValue}>{player.height} cm</Text>
            </View>
          </View>
          
          <View style={styles.infoRow}>
            <View style={styles.infoIconContainer}>
              <Weight size={20} color={Colors.primary[500]} />
            </View>
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Weight</Text>
              <Text style={styles.infoValue}>{player.weight} kg</Text>
            </View>
          </View>
        </Card>
        
        <Card style={styles.contactCard}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          
          <View style={styles.infoRow}>
            <View style={styles.infoIconContainer}>
              <Mail size={20} color={Colors.primary[500]} />
            </View>
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoValue}>{player.email}</Text>
            </View>
          </View>
          
          <View style={styles.infoRow}>
            <View style={styles.infoIconContainer}>
              <Phone size={20} color={Colors.primary[500]} />
            </View>
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Phone</Text>
              <Text style={styles.infoValue}>{player.phone}</Text>
            </View>
          </View>
        </Card>
        
        <Card style={styles.achievementsCard}>
          <Text style={styles.sectionTitle}>Achievements</Text>
          
          {player.achievements.map((achievement, index) => (
            <View key={index} style={styles.achievementItem}>
              <View style={styles.achievementBullet} />
              <Text style={styles.achievementText}>{achievement}</Text>
            </View>
          ))}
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
  profileHeader: {
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  playerImageContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  playerImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: Colors.primary[500],
  },
  playerImagePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.neutral[200],
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.primary[500],
  },
  jerseyNumberBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary[500],
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  jerseyNumberText: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 16,
    color: 'white',
  },
  playerName: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 22,
    color: Colors.neutral[900],
    marginBottom: 4,
  },
  playerPosition: {
    fontFamily: 'Inter-Medium',
    fontSize: 16,
    color: Colors.neutral[600],
    marginBottom: 16,
  },
  teamBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.neutral[100],
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  teamLogo: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 8,
  },
  teamName: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: Colors.neutral[800],
  },
  bioCard: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: Colors.neutral[900],
    marginBottom: 16,
  },
  bioText: {
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    color: Colors.neutral[800],
    lineHeight: 24,
  },
  statsCard: {
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    width: '33%',
    alignItems: 'center',
    marginBottom: 16,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  yellowCard: {
    width: 16,
    height: 22,
    backgroundColor: Colors.warning[500],
    borderRadius: 2,
  },
  redCard: {
    width: 16,
    height: 22,
    backgroundColor: Colors.error[500],
    borderRadius: 2,
  },
  statValue: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: Colors.neutral[900],
  },
  statLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: Colors.neutral[600],
  },
  infoCard: {
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  infoIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  infoTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  infoLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: Colors.neutral[600],
    marginBottom: 2,
  },
  infoValue: {
    fontFamily: 'Inter-Medium',
    fontSize: 16,
    color: Colors.neutral[900],
  },
  contactCard: {
    marginBottom: 16,
  },
  achievementsCard: {
    marginBottom: 16,
  },
  achievementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  achievementBullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary[500],
    marginRight: 12,
  },
  achievementText: {
    fontFamily: 'Inter-Medium',
    fontSize: 16,
    color: Colors.neutral[800],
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
});
