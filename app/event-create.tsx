import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, ScrollView, KeyboardAvoidingView, Platform, Alert, TouchableOpacity, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Colors } from '@/constants/Colors';
import { ArrowLeft, Calendar, Clock, Users, Image as ImageIcon } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { app } from '@/utils/firebase';
import { getFirestore, collection, addDoc } from 'firebase/firestore';
import { getCurrentUserRole } from '@/utils/firebase';
import DateTimePickerModal from 'react-native-modal-datetime-picker';

export default function EventCreateScreen() {
  const insets = useSafeAreaInsets();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [maxTeams, setMaxTeams] = useState('');
  const [eventImage, setEventImage] = useState<string | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [role, setRole] = useState<string | null>(null);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [startDateObj, setStartDateObj] = useState<Date | null>(null);
  const [endDateObj, setEndDateObj] = useState<Date | null>(null);

  React.useEffect(() => {
    (async () => {
      const r = await getCurrentUserRole();
      setRole(r);
      if (r && r.toLowerCase() !== 'admin') {
        Alert.alert('Permission Denied', 'Only admins can create events.');
        router.replace('/(tabs)/events');
      }
    })();
  }, []);

  const handleUploadImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert('Permission Required', 'You need to grant media library permissions to upload an image.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });
    if (!result.canceled) {
      setEventImage(result.assets[0].uri);
    }
  };

  const formatDateTime = (date: Date): string => {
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

  const handleSubmit = async () => {
    if (!title || !description || !location || !maxTeams || !startDate || !endDate) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }
    if (isNaN(parseInt(maxTeams)) || parseInt(maxTeams) <= 0) {
      Alert.alert('Invalid Input', 'Please enter a valid number of maximum teams');
      return;
    }
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      Alert.alert('Invalid Dates', 'Please enter valid dates in the format YYYY-MM-DD HH:mm');
      return;
    }
    if (start >= end) {
      Alert.alert('Invalid Dates', 'End date must be after start date');
      return;
    }
    setIsLoading(true);
    try {
      const db = getFirestore(app);
      await addDoc(collection(db, 'events'), {
        title,
        description,
        location,
        startDate: start.getTime(),
        endDate: end.getTime(),
        imageUrl: eventImage,
        status: 'upcoming',
        maxTeams: parseInt(maxTeams),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      setIsLoading(false);
      router.replace('/(tabs)/events');
    } catch (error) {
      setIsLoading(false);
      Alert.alert('Error', 'Failed to create event. Please try again.');
      console.error('Error creating event:', error);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}> 
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.replace('/(tabs)/events')} style={styles.backButton}>
          <ArrowLeft size={24} color={Colors.neutral[800]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Event</Text>
        <View style={{ width: 24 }} />
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <Card style={styles.formCard}>
            <View style={styles.imageUploadContainer}>
              <View style={styles.imagePlaceholder}>
                {eventImage ? (
                  <Image source={{ uri: eventImage }} style={styles.eventImage} />
                ) : (
                  <ImageIcon size={40} color={Colors.neutral[400]} />
                )}
              </View>
              <Button
                title="Upload Event Image"
                variant="outline"
                size="small"
                style={styles.uploadButton}
                onPress={handleUploadImage}
                textStyle={styles.uploadButtonText}
              />
            </View>
            <Text style={styles.sectionTitle}>Event Information</Text>
            <Text style={styles.inputLabel}>Event Title*</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter event title"
              value={title}
              onChangeText={setTitle}
              placeholderTextColor={Colors.neutral[400]}
            />
            <Text style={styles.inputLabel}>Description*</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Enter event description"
              value={description}
              onChangeText={setDescription}
              placeholderTextColor={Colors.neutral[400]}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            <Text style={styles.inputLabel}>Location*</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter event location"
              value={location}
              onChangeText={setLocation}
              placeholderTextColor={Colors.neutral[400]}
            />
            <Text style={styles.inputLabel}>Start Date & Time*</Text>
            <TouchableOpacity onPress={() => setShowStartPicker(true)}>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD HH:mm"
                value={startDateObj ? formatDateTime(startDateObj) : startDate}
                editable={false}
                pointerEvents="none"
              />
            </TouchableOpacity>
            <DateTimePickerModal
              isVisible={showStartPicker}
              mode="datetime"
              date={startDateObj || new Date()}
              onConfirm={date => {
                setShowStartPicker(false);
                setStartDateObj(date);
                setStartDate(date.toISOString().slice(0, 16).replace('T', ' '));
              }}
              onCancel={() => setShowStartPicker(false)}
            />
            <Text style={styles.inputLabel}>End Date & Time*</Text>
            <TouchableOpacity onPress={() => setShowEndPicker(true)}>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD HH:mm"
                value={endDateObj ? formatDateTime(endDateObj) : endDate}
                editable={false}
                pointerEvents="none"
              />
            </TouchableOpacity>
            <DateTimePickerModal
              isVisible={showEndPicker}
              mode="datetime"
              date={endDateObj || new Date()}
              onConfirm={date => {
                setShowEndPicker(false);
                setEndDateObj(date);
                setEndDate(date.toISOString().slice(0, 16).replace('T', ' '));
              }}
              onCancel={() => setShowEndPicker(false)}
            />
            <Text style={styles.inputLabel}>Maximum Teams*</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter maximum number of teams"
              value={maxTeams}
              onChangeText={setMaxTeams}
              placeholderTextColor={Colors.neutral[400]}
              keyboardType="number-pad"
            />
            <Button
              title="Create Event"
              variant="primary"
              size="large"
              style={styles.submitButton}
              loading={isLoading}
              onPress={handleSubmit}
              disabled={!title || !description || !location || !maxTeams}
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
  imageUploadContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  imagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 12,
    backgroundColor: Colors.neutral[200],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    overflow: 'hidden',
  },
  eventImage: {
    width: '100%',
    height: '100%',
  },
  uploadButton: {
    minWidth: 180,
  },
  uploadButtonText: {
    color: Colors.primary[600],
  },
  sectionTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: Colors.neutral[900],
    marginBottom: 16,
    marginTop: 8,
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
  textArea: {
    minHeight: 100,
  },
  dropdownButton: {
    height: 50,
    borderWidth: 1,
    borderColor: Colors.neutral[300],
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
    backgroundColor: 'white',
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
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
  inputIcon: {
    marginRight: 10,
  },
  submitButton: {
    marginTop: 16,
  },
});
