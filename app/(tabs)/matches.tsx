import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, RefreshControl, Pressable, Image, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '@/components/common/Card';
import { Colors } from '@/constants/Colors';
import { Calendar, MapPin } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import { app } from '@/utils/firebase';
import { getCurrentUserRole } from '@/utils/firebase';
import { format } from 'date-fns';

export default function MatchesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<string | null>(null);

  const fetchMatches = async () => {
    try {
      setLoading(true);
      const db = getFirestore(app);
      const matchesSnapshot = await getDocs(collection(db, 'matches'));
      const allMatches = matchesSnapshot.docs.map(docSnap => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          ...data,
        };
      });
      setMatches(allMatches);
    } catch (error) {
      console.error('Error fetching matches:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMatches();
    // Fetch user role
    (async () => {
      const userRole = await getCurrentUserRole();
      setRole(userRole);
    })();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchMatches();
  };

  const getMatchesByStatus = (status: string) => {
    if (status === 'results') {
      return matches.filter(match => match.status === 'completed');
    }
    if (status === 'upcoming') {
      // Exclude live matches from upcoming
      return matches.filter(match => match.status === 'upcoming');
    }
    if (status === 'live') {
      return matches.filter(match => match.status === 'live');
    }
    return matches.filter(match => match.status === status);
  };

  const displayedMatches =
    activeTab === 'upcoming' ? getMatchesByStatus('upcoming') :
    activeTab === 'live' ? getMatchesByStatus('live') :
    activeTab === 'results' ? getMatchesByStatus('results') : [];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.titleText}>Matches</Text>
      </View>
      <View style={styles.tabsContainer}>
        <Pressable 
          style={[styles.tab, activeTab === 'upcoming' && styles.activeTab]}
          onPress={() => setActiveTab('upcoming')}>
          <Text style={[styles.tabText, activeTab === 'upcoming' && styles.activeTabText]}>
            Upcoming
          </Text>
        </Pressable>
        <Pressable 
          style={[styles.tab, activeTab === 'live' && styles.activeTab]}
          onPress={() => setActiveTab('live')}>
          <Text style={[styles.tabText, activeTab === 'live' && styles.activeTabText]}>
            Live
          </Text>
          {getMatchesByStatus('live').length > 0 && (
            <View style={styles.liveBadge}>
              <Text style={styles.liveBadgeText}>{getMatchesByStatus('live').length}</Text>
            </View>
          )}
        </Pressable>
        <Pressable 
          style={[styles.tab, activeTab === 'results' && styles.activeTab]}
          onPress={() => setActiveTab('results')}>
          <Text style={[styles.tabText, activeTab === 'results' && styles.activeTabText]}>
            Results
          </Text>
        </Pressable>
      </View>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary[500]} />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }>
          {displayedMatches.map((match, index) => (
            <Card key={match.id || index} style={styles.matchCard}>
              {match.status === 'live' && (
                <View style={styles.liveIndicator}>
                  <View style={styles.liveBlinkingDot} />
                  <Text style={styles.liveText}>LIVE</Text>
                </View>
              )}
              <View style={styles.matchHeader}>
                <View style={styles.matchDateContainer}>
                  <Calendar size={16} color={Colors.neutral[600]} style={styles.calendarIcon} />
                  <Text style={styles.matchDate}>{match.date}</Text>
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
                  <Text style={styles.teamName}>{match.homeTeam?.name || match.homeTeam}</Text>
                  <Text style={styles.teamDivision}>{match.homeTeam?.division}</Text>
                </View>
                <View style={styles.scoreContainer}>
                  {match.status === 'upcoming' ? (
                    <>
                      <Text style={styles.vsText}>VS</Text>
                      <Text style={styles.matchTime}>{match.time}</Text>
                    </>
                  ) : (
                    <>
                      <View style={styles.scoreBox}>
                        <Text style={styles.scoreText}>{match.homeTeam?.score}</Text>
                      </View>
                      <Text style={styles.scoreDivider}>:</Text>
                      <View style={styles.scoreBox}>
                        <Text style={styles.scoreText}>{match.awayTeam?.score}</Text>
                      </View>
                      {match.status === 'live' && (
                        <Text style={styles.periodText}>{match.period}</Text>
                      )}
                    </>
                  )}
                </View>
                <View style={styles.teamColumn}>
                  {match.awayTeam?.logoUrl ? (
                    <Image source={{ uri: match.awayTeam.logoUrl }} style={styles.teamLogo} />
                  ) : null}
                  <Text style={styles.teamName}>{match.awayTeam?.name || match.awayTeam}</Text>
                  <Text style={styles.teamDivision}>{match.awayTeam?.division}</Text>
                </View>
              </View>
              {match.status === 'completed' && match.summary && (
                <View style={styles.matchSummary}>
                  <Text style={styles.summaryText}>{match.summary}</Text>
                </View>
              )}
              <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 8 }}>
                <Pressable
                  style={{ paddingVertical: 6, paddingHorizontal: 16, backgroundColor: Colors.primary[50], borderRadius: 8 }}
                  onPress={() => router.push(`/match-details?id=${match.id}`)}
                >
                  <Text style={{ color: Colors.primary[600], fontFamily: 'Inter-SemiBold' }}>Details</Text>
                </Pressable>
              </View>
            </Card>
          ))}
        </ScrollView>
      )}
      {/* Only show FAB for Admins and Coaches */}
      {role && (role.toLowerCase() === 'admin' || role.toLowerCase() === 'coach') && (
        <Pressable style={styles.fabButton} onPress={() => {
          // @ts-ignore - route exists
          router.push('/match-create');
        }}>
          <Text style={styles.fabButtonText}>+</Text>
        </Pressable>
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
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: 'white',
  },
  titleText: {
    fontFamily: 'Poppins-Bold',
    fontSize: 24,
    color: Colors.neutral[900],
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: Colors.primary[500],
  },
  tabText: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: Colors.neutral[600],
  },
  activeTabText: {
    color: Colors.primary[500],
    fontFamily: 'Inter-SemiBold',
  },
  liveBadge: {
    backgroundColor: Colors.secondary[500],
    borderRadius: 10,
    marginLeft: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  liveBadgeText: {
    color: 'white',
    fontFamily: 'Inter-Bold',
    fontSize: 10,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  matchCard: {
    marginBottom: 16,
    padding: 16,
    position: 'relative',
  },
  liveIndicator: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: Colors.secondary[500],
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  liveBlinkingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'white',
    marginRight: 6,
  },
  liveText: {
    color: 'white',
    fontFamily: 'Inter-Bold',
    fontSize: 12,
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
  },
  scoreBox: {
    backgroundColor: Colors.neutral[100],
    width: 36,
    height: 36,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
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
  periodText: {
    fontFamily: 'Inter-Medium',
    fontSize: 12,
    color: Colors.secondary[500],
    marginTop: 4,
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
  fabButton: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    width: 56,
    height: 56,
    backgroundColor: Colors.primary[500],
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  fabButtonText: {
    color: 'white',
    fontFamily: 'Poppins-Bold',
    fontSize: 24,
    lineHeight: 24,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  cardDate: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: Colors.neutral[700],
  },
  cardVSColumn: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 48,
  },
  cardTime: {
    fontFamily: 'Inter-Medium',
    fontSize: 15,
    color: Colors.neutral[700],
    marginTop: 2,
  },
});