import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Colors } from '@/constants/Colors';
import { LogOut, User, Settings, Shield, HelpCircle } from 'lucide-react-native';
import { getAuth, signOut } from 'firebase/auth';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { app } from '@/utils/firebase';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const auth = getAuth(app);
        const currentUser = auth.currentUser;
        if (!currentUser) {
          setLoading(false);
          return;
        }
        const db = getFirestore(app);
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDocSnap = await getDoc(userDocRef);
        if (userDocSnap.exists()) {
          setUserData(userDocSnap.data());
        }
        setLoading(false);
      } catch (error) {
        setLoading(false);
      }
    };
    fetchUserData();
  }, []);

  const handleLogout = async () => {
    try {
      const auth = getAuth(app);
      await signOut(auth);
      router.replace('/login');
    } catch (error) {
      // Optionally handle error (e.g., show a toast)
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top, justifyContent: 'center', alignItems: 'center' }]}> 
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}> 
      <View style={styles.header}>
        <Text style={styles.titleText}>Profile</Text>
      </View>

      <View style={styles.profileSection}>
        <View style={styles.avatarContainer}>
          <Image 
            source={{ uri: userData?.photoUrl || 'https://images.pexels.com/photos/6146931/pexels-photo-6146931.jpeg' }} 
            style={styles.avatar} 
          />
        </View>
        <Text style={styles.userName}>{userData?.fullName || userData?.username || userData?.email || 'User'}</Text>
        <Text style={styles.userRole}>{userData?.role ? userData.role.charAt(0).toUpperCase() + userData.role.slice(1) : ''}</Text>
      </View>

      <Card style={styles.menuCard}>
        <View style={styles.menuItem}>
          <User size={24} color={Colors.primary[500]} style={styles.menuIcon} />
          <Text style={styles.menuText} onPress={() => router.push('/account-information')}>Account Information</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.menuItem}>
          <Shield size={24} color={Colors.primary[500]} style={styles.menuIcon} />
          <Text style={styles.menuText} onPress={() => router.push('/privacy-security')}>Privacy & Security</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.menuItem}>
          <Settings size={24} color={Colors.primary[500]} style={styles.menuIcon} />
          <Text style={styles.menuText} onPress={() => router.push('/settings')}>Settings</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.menuItem}>
          <HelpCircle size={24} color={Colors.primary[500]} style={styles.menuIcon} />
          <Text style={styles.menuText} onPress={() => router.push('/help-support')}>Help & Support</Text>
        </View>
      </Card>

      <Button
        title="Logout"
        variant="outline"
        size="large"
        style={styles.logoutButton}
        onPress={handleLogout}
        textStyle={styles.logoutButtonText}
      />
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
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: 'white',
  },
  titleText: {
    fontFamily: 'Poppins-Bold',
    fontSize: 24,
    color: Colors.neutral[900],
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: 24,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[200],
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    overflow: 'hidden',
    marginBottom: 16,
    borderWidth: 3,
    borderColor: Colors.primary[500],
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  userName: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 20,
    color: Colors.neutral[900],
    marginBottom: 4,
  },
  userRole: {
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    color: Colors.neutral[600],
  },
  menuCard: {
    margin: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  menuIcon: {
    marginRight: 16,
  },
  menuText: {
    fontFamily: 'Inter-Medium',
    fontSize: 16,
    color: Colors.neutral[900],
  },
  divider: {
    height: 1,
    backgroundColor: Colors.neutral[200],
  },
  logoutButton: {
    margin: 16,
    borderColor: Colors.error[500],
  },
  logoutButtonText: {
    color: Colors.error[500],
  },
});
