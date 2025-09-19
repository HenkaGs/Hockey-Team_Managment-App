import React from 'react';
import { StyleSheet, View, Image, Text, ViewStyle } from 'react-native';
import { Colors } from '@/constants/Colors';

type AvatarSize = 'small' | 'medium' | 'large';

interface AvatarProps {
  uri?: string | null;
  name?: string;
  size?: AvatarSize;
  style?: ViewStyle;
}

export function Avatar({ uri, name, size = 'medium', style }: AvatarProps) {
  const sizeStyles = styles[size];
  const initials = name
    ? name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '';

  return (
    <View style={[styles.avatar, sizeStyles, style]}>
      {uri ? (
        <Image source={{ uri }} style={sizeStyles} />
      ) : (
        <Text style={[styles.initials, styles[`${size}Text`]]}>{initials}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    backgroundColor: Colors.primary[100],
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  small: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  medium: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  large: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  initials: {
    color: Colors.primary[800],
    fontFamily: 'Inter-Medium',
  },
  smallText: {
    fontSize: 12,
  },
  mediumText: {
    fontSize: 16,
  },
  largeText: {
    fontSize: 24,
  },
});