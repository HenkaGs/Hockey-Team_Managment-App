import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, RefreshControl, Image, Pressable, Alert, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { Colors } from '@/constants/Colors';
import { Calendar as CalendarIcon, MapPin, Users, Clock, Plus } from 'lucide-react-native';
import { getFirestore, collection, getDocs, doc, updateDoc, setDoc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { app } from '@/utils/firebase';
import { getCurrentUserRole } from '@/utils/firebase';

// Helper functions for date formatting
const formatDate = (date: Date): string => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = date.getDate();
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  const hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const formattedHours = hours % 12 || 12;
  
  return `${month} ${day}, ${year} ${formattedHours}:${minutes} ${ampm}`;
};

const formatTime = (date: Date): string => {
  const hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const formattedHours = hours % 12 || 12;
  
  return `${formattedHours}:${minutes} ${ampm}`;
};

export default function EventsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState<any[]>([]);
  const [myEvents, setMyEvents] = useState<any[]>([]);
  const [role, setRole] = useState<string | null>(null);
  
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
      // Sort events by date
      allEvents.sort((a, b) => a.startDate - b.startDate);
      setEvents(allEvents);

      // Fetch user's registered events from Firestore
      const auth = getAuth();
      const user = auth.currentUser;
      if (user) {
        const userEventsSnapshot = await getDocs(collection(db, 'userEvents', user.uid, 'events'));
        const userEventIds = userEventsSnapshot.docs.map(doc => doc.id);
        const userEvents = allEvents.filter(e => userEventIds.includes(e.id));
        setMyEvents(userEvents);
      } else {
        setMyEvents([]);
      }
    } catch (error) {
      console.error('Error fetching events:', error);
      Alert.alert('Error', 'Failed to load events. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);
  
  // Fetch events when the screen is focused
  useFocusEffect(
    useCallback(() => {
      fetchEvents();
      return () => {};
    }, [])
  );
  
  useEffect(() => {
    (async () => {
      const r = await getCurrentUserRole();
      setRole(r);
    })();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchEvents();
  };
  
  const handleRegisterTeam = async (eventId: string) => {
    if (role !== 'Admin' && role !== 'Coach') {
      Alert.alert('Permission Denied', 'Only admins and coaches can register for events.');
      return;
    }
    try {
      setLoading(true);
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user) {
        Alert.alert('Error', 'You must be logged in to register for events.');
        return;
      }
      // Find the event
      const event = events.find(e => e.id === eventId);
      if (!event) {
        Alert.alert('Error', 'Event not found.');
        return;
      }
      // Add to userEvents in Firestore
      const db = getFirestore(app);
      const userEventRef = doc(db, 'userEvents', user.uid, 'events', eventId);
      await updateDoc(doc(db, 'events', eventId), {
        registeredTeams: (event.registeredTeams || 0) + 1
      });
      await updateDoc(userEventRef, {
        registered: true,
        registeredAt: Date.now(),
      }).catch(async (err) => {
        // If doc doesn't exist, create it
        await setDoc(userEventRef, {
          registered: true,
          registeredAt: Date.now(),
        });
      });
      // Update local state
      setMyEvents(prev => [...prev, event]);
      setEvents(prevEvents => prevEvents.map(e =>
        e.id === eventId ? { ...e, registeredTeams: (event.registeredTeams || 0) + 1 } : e
      ));
      Alert.alert('Success', 'You have registered for this event!');
    } catch (error) {
      console.error('Error registering for event:', error);
      Alert.alert('Error', 'Failed to register for event.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleUnregisterTeam = async (eventId: string) => {
    if (role !== 'Admin' && role !== 'Coach') {
      Alert.alert('Permission Denied', 'Only admins and coaches can unregister from events.');
      return;
    }
    try {
      setLoading(true);
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user) {
        Alert.alert('Error', 'You must be logged in to unregister from events.');
        return;
      }
      // Remove from userEvents in Firestore
      const db = getFirestore(app);
      const userEventRef = doc(db, 'userEvents', user.uid, 'events', eventId);
      await setDoc(userEventRef, {}, { merge: false }); // Overwrite with empty doc (or use deleteDoc if available)
      // Decrement registeredTeams in Firestore
      const event = events.find(e => e.id === eventId);
      const newCount = Math.max((event?.registeredTeams || 1) - 1, 0);
      await updateDoc(doc(db, 'events', eventId), {
        registeredTeams: newCount
      });
      // Update local state
      setMyEvents(prev => prev.filter(e => e.id !== eventId));
      setEvents(prevEvents => prevEvents.map(e =>
        e.id === eventId ? { ...e, registeredTeams: newCount } : e
      ));
      Alert.alert('Success', 'You have unregistered from this event.');
    } catch (error) {
      console.error('Error unregistering from event:', error);
      Alert.alert('Error', 'Failed to unregister from event.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleCreateEvent = () => {
    // @ts-ignore - Ignoring type error for now as the route will be created
    router.push('/event-create');
  };
  
  const handleViewEventDetails = (eventId: string) => {
    // @ts-ignore - Ignoring type error for now as the route will be created
    router.push(`/event-details?id=${eventId}`);
  };
  
  const filteredEvents = 
    activeTab === 'upcoming' ? events.filter(event => {
      const now = Date.now();
      // Only show events that are upcoming or ongoing and end in the future
      return (event.status === 'upcoming' || event.status === 'ongoing') && event.endDate >= now;
    }) : 
    activeTab === 'past' ? events.filter(event => {
      const now = Date.now();
      // Show events that are completed, cancelled, or ended in the past
      return (event.status === 'completed' || event.status === 'cancelled' || event.endDate < now);
    }) :
    myEvents;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}> 
      <View style={styles.header}>
        <Text style={styles.titleText}>Events</Text>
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
          style={[styles.tab, activeTab === 'past' && styles.activeTab]}
          onPress={() => setActiveTab('past')}>
          <Text style={[styles.tabText, activeTab === 'past' && styles.activeTabText]}>
            Past
          </Text>
        </Pressable>
        <Pressable 
          style={[styles.tab, activeTab === 'myEvents' && styles.activeTab]}
          onPress={() => setActiveTab('myEvents')}>
          <Text style={[styles.tabText, activeTab === 'myEvents' && styles.activeTabText]}>
            My Events
          </Text>
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.primary[500]} />
            <Text style={styles.loadingText}>Loading events...</Text>
          </View>
        ) : activeTab === 'myEvents' && myEvents.length === 0 ? (
          <EmptyState
            title="No Events Registered"
            message="You haven't registered for any events yet. Browse upcoming events and register to participate."
            buttonTitle="Browse Events"
            onButtonPress={() => setActiveTab('upcoming')}
            icon={<CalendarIcon size={48} color={Colors.neutral[300]} />}
            style={styles.emptyState}
          />
        ) : filteredEvents.length === 0 ? (
          <EmptyState
            title="No Events Found"
            message="There are no events to display at this time."
            icon={<CalendarIcon size={48} color={Colors.neutral[300]} />}
            style={styles.emptyState}
          />
        ) : (
          filteredEvents.map((event, index) => {
            // Format date for display
            const startDate = new Date(event.startDate);
            const day = startDate.getDate().toString().padStart(2, '0');
            const month = new Intl.DateTimeFormat('en', { month: 'short' }).format(startDate).toUpperCase();
            
            return (
              <Card key={event.id} style={styles.eventCard}>
                <Image 
                  source={{ uri: event.imageUrl || 'https://images.pexels.com/photos/6646175/pexels-photo-6646175.jpeg' }} 
                  style={styles.eventImage} 
                />
                
                <View style={styles.dateTag}>
                  <Text style={styles.dateDay}>{day}</Text>
                  <Text style={styles.dateMonth}>{month}</Text>
                </View>
                
                <View style={styles.eventContent}>
                  <Text style={styles.eventTitle}>{event.title}</Text>
                  
                  <View style={styles.eventMetaRow}>
                    <MapPin size={16} color={Colors.neutral[600]} style={styles.metaIcon} />
                    <Text style={styles.eventMetaText}>{event.location}</Text>
                  </View>
                  
                  <View style={styles.eventMetaRow}>
                    <Clock size={16} color={Colors.neutral[600]} style={styles.metaIcon} />
                    <Text style={styles.eventMetaText}>
                      {formatDate(new Date(event.startDate))} - {formatTime(new Date(event.endDate))}
                    </Text>
                  </View>
                  
                  <View style={styles.eventMetaRow}>
                    <Users size={16} color={Colors.neutral[600]} style={styles.metaIcon} />
                    <Text style={styles.eventMetaText}>{event.registeredTeams} / {event.maxTeams} Teams</Text>
                  </View>
                  
                  <Text style={styles.eventDescription} numberOfLines={2}>
                    {event.description}
                  </Text>
                  
                  <View style={styles.eventFooter}>
                    {event.status === 'upcoming' || event.status === 'ongoing' ? (
                      <>
                        <Button 
                          title="Details" 
                          variant="outline" 
                          style={styles.detailsButton} 
                          onPress={() => handleViewEventDetails(event.id)}
                        />
                        {myEvents.some(e => e.id === event.id) ? (
                          <Button
                            title="Unregister"
                            style={styles.viewResultsButton}
                            onPress={() => handleUnregisterTeam(event.id)}
                            variant="outline"
                          />
                        ) : (
                          <Button 
                            title="Register" 
                            style={styles.viewResultsButton} 
                            onPress={() => handleRegisterTeam(event.id)}
                          />
                        )}
                      </>
                    ) : (
                      <Button 
                        title="View Results" 
                        style={{...styles.viewResultsButton, width: '100%'}} 
                        onPress={() => handleViewEventDetails(event.id)}
                      />
                    )}
                  </View>
                </View>
              </Card>
            );
          })
        )}
      </ScrollView>

      {/* FAB for Add Event, only for Admins */}
      {role && role.toLowerCase() === 'admin' && (
        <Pressable style={styles.fabButton} onPress={handleCreateEvent}>
          <Plus size={24} color="white" />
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
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  eventCard: {
    marginBottom: 16,
    padding: 0,
    overflow: 'hidden',
  },
  eventImage: {
    width: '100%',
    height: 150,
  },
  dateTag: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
    minWidth: 60,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  dateDay: {
    fontFamily: 'Poppins-Bold',
    fontSize: 18,
    color: Colors.primary[500],
  },
  dateMonth: {
    fontFamily: 'Inter-Medium',
    fontSize: 12,
    color: Colors.neutral[700],
  },
  eventContent: {
    padding: 16,
  },
  eventTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 18,
    color: Colors.neutral[900],
    marginBottom: 8,
  },
  eventMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  metaIcon: {
    marginRight: 8,
  },
  eventMetaText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: Colors.neutral[700],
  },
  eventDescription: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: Colors.neutral[700],
    marginTop: 8,
    marginBottom: 16,
  },
  eventFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailsButton: {
    flex: 1,
    marginRight: 8,
  },
  viewResultsButton: {
    flex: 1,
  },
  fabButton: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary[500],
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  fabButtonText: {
    color: 'white',
  },
  emptyState: {
    marginTop: 60,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 300,
  },
  loadingText: {
    marginTop: 16,
    fontFamily: 'Inter-Medium',
    fontSize: 16,
    color: Colors.neutral[600],
  },
});