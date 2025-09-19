import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, Image, Pressable, ActivityIndicator, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, MapPin, Calendar, Clock, Trash2 } from 'lucide-react-native';
import { Colors } from '@/constants/Colors';
import { Button } from '@/components/common/Button';
import { getFirestore, doc, getDoc, deleteDoc } from 'firebase/firestore';
import { app } from '@/utils/firebase';
import { getCurrentUserRole } from '@/utils/firebase';

const formatFullDate = (date: Date): string => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dayName = days[date.getDay()];
  const monthName = months[date.getMonth()];
  const day = date.getDate();
  const year = date.getFullYear();
  return `${dayName}, ${monthName} ${day}, ${year}`;
};

const formatTime = (date: Date): string => {
  const hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const formattedHours = hours % 12 || 12;
  return `${formattedHours}:${minutes} ${ampm}`;
};

export default function EventDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const eventId = Array.isArray(id) ? id[0] : id || '';
  const [loading, setLoading] = useState(true);
  const [event, setEvent] = useState<any | null>(null);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        setLoading(true);
        const db = getFirestore(app);
        const eventDoc = await getDoc(doc(db, 'events', eventId));
        if (!eventDoc.exists()) {
          setEvent(null);
          return;
        }
        setEvent({ id: eventDoc.id, ...eventDoc.data() });
      } catch (error) {
        console.error('Error fetching event details:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchEventDetails();
  }, [eventId]);

  useEffect(() => {
    (async () => {
      const r = await getCurrentUserRole();
      setRole(r);
    })();
  }, []);

  const handleDeleteEvent = async () => {
    if (role !== 'Admin') {
      Alert.alert('Permission Denied', 'Only admins can remove events.');
      return;
    }
    try {
      const db = getFirestore(app);
      await deleteDoc(doc(db, 'events', eventId));
      router.back();
    } catch (error) {
      console.error('Error deleting event:', error);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary[500]} />
        <Text style={styles.loadingText}>Loading event details...</Text>
      </View>
    );
  }

  if (!event) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Event not found</Text>
        <Button title="Go Back" onPress={() => router.back()} style={styles.errorButton} />
      </View>
    );
  }

  const startDate = new Date(event.startDate);
  const endDate = new Date(event.endDate);

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Image 
          source={{ uri: event.imageUrl || 'https://images.pexels.com/photos/6646175/pexels-photo-6646175.jpeg' }} 
          style={styles.headerImage} 
        />
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <ChevronLeft size={24} color="white" />
        </Pressable>
        {/* Remove Event Button */}
        <Pressable style={styles.deleteButton} onPress={handleDeleteEvent}>
          <Trash2 size={22} color={Colors.error[600]} />
          <Text style={styles.deleteButtonText}>Remove Event</Text>
        </Pressable>
        <View style={styles.content}>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>{event.title}</Text>
            <View style={[styles.statusBadge, 
              event.status === 'upcoming' ? styles.upcomingBadge :
              event.status === 'ongoing' ? styles.ongoingBadge :
              event.status === 'completed' ? styles.completedBadge :
              styles.cancelledBadge
            ]}>
              <Text style={styles.statusText}>
                {event.status ? event.status.charAt(0).toUpperCase() + event.status.slice(1) : ''}
              </Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <Calendar size={20} color={Colors.neutral[600]} style={styles.infoIcon} />
            <Text style={styles.infoText}>{formatFullDate(startDate)}</Text>
          </View>
          <View style={styles.infoRow}>
            <Clock size={20} color={Colors.neutral[600]} style={styles.infoIcon} />
            <Text style={styles.infoText}>
              {startDate.toDateString() === endDate.toDateString()
                ? `${formatTime(startDate)} - ${formatTime(endDate)}`
                : `${formatFullDate(startDate)} ${formatTime(startDate)} -\n${formatFullDate(endDate)} ${formatTime(endDate)}`}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <MapPin size={20} color={Colors.neutral[600]} style={styles.infoIcon} />
            <Text style={styles.infoText}>{event.location}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoText}>
              {event.registeredTeams} / {event.maxTeams} Teams Registered
            </Text>
          </View>
          <View style={styles.descriptionContainer}>
            <Text style={styles.sectionTitle}>About this Event</Text>
            <Text style={styles.description}>{event.description}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral[50],
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontFamily: 'Inter-Medium',
    fontSize: 16,
    color: Colors.neutral[600],
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontFamily: 'Inter-Medium',
    fontSize: 18,
    color: Colors.neutral[800],
    marginBottom: 20,
  },
  errorButton: {
    width: 200,
  },
  headerImage: {
    width: '100%',
    height: 200,
  },
  backButton: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    margin: 16,
    padding: 8,
    borderRadius: 8,
    backgroundColor: Colors.error[50],
  },
  deleteButtonText: {
    color: Colors.error[600],
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    marginLeft: 8,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontFamily: 'Poppins-Bold',
    fontSize: 24,
    color: Colors.neutral[900],
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginLeft: 8,
  },
  upcomingBadge: {
    backgroundColor: Colors.primary[100],
  },
  ongoingBadge: {
    backgroundColor: Colors.success[100],
  },
  completedBadge: {
    backgroundColor: Colors.neutral[200],
  },
  cancelledBadge: {
    backgroundColor: Colors.error[100],
  },
  statusText: {
    fontFamily: 'Inter-Medium',
    fontSize: 12,
    color: Colors.neutral[800],
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoIcon: {
    marginRight: 12,
  },
  infoText: {
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    color: Colors.neutral[800],
  },
  descriptionContainer: {
    marginTop: 24,
    marginBottom: 24,
  },
  sectionTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 18,
    color: Colors.neutral[900],
    marginBottom: 12,
  },
  description: {
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    color: Colors.neutral[800],
    lineHeight: 24,
  },
});
