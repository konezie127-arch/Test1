import React from 'react';
import { View, Pressable } from 'react-native';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, className = '', onClick }) => {
  if (onClick) {
    return (
      <Pressable onPress={onClick} className={`bg-white rounded-2xl shadow-card p-4 active:opacity-80 ${className}`}>
        {children}
      </Pressable>
    );
  }
  return <View className={`bg-white rounded-2xl shadow-card p-4 ${className}`}>{children}</View>;
};
