import React, { useState, useEffect, useCallback } from 'react';
import { ScrollView, StyleSheet, Text, View, Image, RefreshControl, ActivityIndicator, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Colors } from '@/constants/Colors';
import { Bell, ChevronRight } from 'lucide-react-native';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import { app } from '@/utils/firebase';

// Helper function for formatting dates
const formatEventDate = (timestamp: number) => {
  const date = new Date(timestamp);
  const day = date.getDate().toString().padStart(2, '0');
  const month = new Intl.DateTimeFormat('en', { month: 'short' }).format(date).toUpperCase();
  const time = new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit', hour12: true }).format(date);
  
  return { day, month, time };
};

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [upcomingEvents, setUpcomingEvents] = useState<any[]>([]);
  const [upcomingMatches, setUpcomingMatches] = useState<any[]>([]);
  
  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      const db = getFirestore(app);
      const eventsSnapshot = await getDocs(collection(db, 'events'));
      const allEvents = eventsSnapshot.docs.map(docSnap => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          title: data.title || '',
          description: data.description || '',
          location: data.location || '',
          startDate: data.startDate,
          endDate: data.endDate,
          imageUrl: data.imageUrl || '',
          status: data.status || 'upcoming',
          maxTeams: data.maxTeams || 0,
          registeredTeams: data.registeredTeams || 0,
        };
      });
      
      // Filter for upcoming events and sort by date
      const upcoming = allEvents
        .filter(event => event.status === 'upcoming')
        .sort((a, b) => a.startDate - b.startDate)
        .slice(0, 5); // Get the first 5 upcoming events
      
      setUpcomingEvents(upcoming);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);
  
  // Fetch upcoming matches from Firestore
  const fetchMatches = useCallback(async () => {
    try {
      const db = getFirestore(app);
      const matchesSnapshot = await getDocs(collection(db, 'matches'));
      const now = Date.now();
      const allMatches = matchesSnapshot.docs.map(docSnap => {
        const data = docSnap.data();
        let dateDay = '', dateMonth = '', matchDate: number | null = null;
        if (data.date) {
          const dateVal = typeof data.date === 'number' ? data.date : Date.parse(data.date);
          if (!isNaN(dateVal)) {
            matchDate = dateVal;
            const dateObj = new Date(dateVal);
            dateDay = dateObj.getDate().toString().padStart(2, '0');
            dateMonth = new Intl.DateTimeFormat('en', { month: 'short' }).format(dateObj).toUpperCase();
          }
        }
        return {
          id: docSnap.id,
          ...data,
          dateDay,
          dateMonth,
          matchDate,
        };
      });
      // Only include matches with a valid future date
      const upcoming = allMatches
        .filter(match => typeof match.matchDate === 'number' && match.matchDate > now)
        .sort((a, b) => (a.matchDate ?? 0) - (b.matchDate ?? 0));
      setUpcomingMatches(upcoming);
    } catch (error) {
      console.error('Error fetching matches:', error);
    }
  }, []);
  
  // Fetch events and matches when the screen is focused
  useFocusEffect(
    useCallback(() => {
      fetchEvents();
      fetchMatches();
      return () => {};
    }, [fetchEvents, fetchMatches])
  );
  
  const onRefresh = () => {
    setRefreshing(true);
    fetchEvents();
    fetchMatches();
  };
  
  const handleViewAllEvents = () => {
    // @ts-ignore - Ignoring type error as the route exists
    router.push('/(tabs)/events');
  };
  
  const handleEventPress = (eventId: string) => {
    // @ts-ignore - Ignoring type error as the route will be created
    router.push(`/event-details?id=${eventId}`);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>Welcome to</Text>
          <Text style={styles.titleText}>Namibia Hockey</Text>
        </View>
        <View style={styles.bellContainer}>
          <Bell size={24} color={Colors.neutral[700]} />
          <View style={styles.bellBadge} />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        <Card elevation="low" style={styles.featuredCard}>
          <Image
            source={{ uri: 'https://images.pexels.com/photos/6956436/pexels-photo-6956436.jpeg' }}
            style={styles.cardImage}
          />
          <View style={styles.cardOverlay}>
            <Text style={styles.cardOverlayText}>2025 Season</Text>
            <Text style={styles.cardTitle}>Registration Now Open</Text>
            <Button title="Register Now" style={styles.cardButton} onPress={() => router.push('/(tabs)/teams')} />
          </View>
        </Card>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Upcoming Events</Text>
          <Button 
            title="View All" 
            variant="ghost" 
            size="small" 
            onPress={handleViewAllEvents}
          />
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={Colors.primary[500]} />
            <Text style={styles.loadingText}>Loading events...</Text>
          </View>
        ) : upcomingEvents.length === 0 ? (
          <Text style={styles.noEventsText}>No upcoming events found</Text>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.eventsScrollContainer}>
            {upcomingEvents.map((event) => {
              const { day, month, time } = formatEventDate(event.startDate);
              
              return (
                <Pressable key={event.id} onPress={() => handleEventPress(event.id)}>
                  <Card style={styles.eventCard}>
                    <View style={styles.dateContainer}>
                      <Text style={styles.dateDay}>{day}</Text>
                      <Text style={styles.dateMonth}>{month}</Text>
                    </View>
                    <Text style={styles.eventTitle}>{event.title}</Text>
                    <Text style={styles.eventLocation}>{event.location}</Text>
                    <View style={styles.eventFooter}>
                      <Text style={styles.eventTime}>{time}</Text>
                      <ChevronRight size={16} color={Colors.primary[500]} />
                    </View>
                  </Card>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Upcoming Matches</Text>
          <Button title="View All" variant="ghost" size="small" onPress={() => router.push('/(tabs)/matches')} />
        </View>

        {/* Upcoming Matches Horizontal Scroll */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.eventsScrollContainer}
        >
          {upcomingMatches.length === 0 ? (
            <Text style={styles.noEventsText}>No upcoming matches found</Text>
          ) : (
            upcomingMatches.map((match) => (
              <Card key={match.id} style={styles.eventCard}>
                <View style={styles.dateContainer}>
                  <Text style={styles.dateDay}>{match.dateDay}</Text>
                  <Text style={styles.dateMonth}>{match.dateMonth}</Text>
                </View>
                <Text style={styles.eventTitle}>{match.homeTeam?.name || match.homeTeam} vs {match.awayTeam?.name || match.awayTeam}</Text>
                <Text style={styles.eventLocation}>{match.location}</Text>
                <View style={styles.eventFooter}>
                  <Text style={styles.eventTime}>{match.time}</Text>
                </View>
              </Card>
            ))
          )}
        </ScrollView>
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
  },
  welcomeText: {
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    color: Colors.neutral[600],
  },
  titleText: {
    fontFamily: 'Poppins-Bold',
    fontSize: 24,
    color: Colors.primary[600],
  },
  bellContainer: {
    position: 'relative',
    padding: 8,
  },
  bellBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.secondary[500],
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  featuredCard: {
    padding: 0,
    overflow: 'hidden',
    height: 200,
  },
  cardImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  cardOverlay: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 16,
    height: '100%',
    justifyContent: 'flex-end',
  },
  cardOverlayText: {
    color: 'white',
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    marginBottom: 4,
  },
  cardTitle: {
    color: 'white',
    fontFamily: 'Poppins-Bold',
    fontSize: 24,
    marginBottom: 16,
  },
  cardButton: {
    width: 150,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 8,
  },
  sectionTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: Colors.neutral[900],
  },
  eventsScrollContainer: {
    paddingRight: 16,
  },
  eventCard: {
    width: 200,
    marginRight: 12,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  dateDay: {
    fontFamily: 'Poppins-Bold',
    fontSize: 20,
    color: Colors.primary[500],
  },
  dateMonth: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: Colors.primary[500],
    marginLeft: 4,
  },
  eventTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
    color: Colors.neutral[900],
    marginBottom: 4,
  },
  eventLocation: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: Colors.neutral[600],
    marginBottom: 8,
  },
  eventFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eventTime: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: Colors.primary[500],
  },
  loadingContainer: {
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: Colors.neutral[600],
    marginTop: 8,
  },
  noEventsText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: Colors.neutral[600],
    fontStyle: 'italic',
    marginVertical: 16,
    textAlign: 'center',
  },
});