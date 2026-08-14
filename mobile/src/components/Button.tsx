import React from 'react';
import { Pressable, Text, View, ActivityIndicator, PressableProps } from 'react-native';
import { colors } from '../theme/colors';

interface ButtonProps extends PressableProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  fullWidth?: boolean;
  isLoading?: boolean;
  className?: string;
  disabled?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  fullWidth = true,
  isLoading = false,
  className = '',
  disabled,
  ...props
}) => {
  const variants: Record<string, string> = {
    primary: 'bg-orange shadow-soft',
    secondary: 'bg-transparent border-2 border-navy',
    danger: 'bg-danger shadow-soft',
    ghost: 'bg-transparent',
  };
  const textVariants: Record<string, string> = {
    primary: 'text-white',
    secondary: 'text-navy',
    danger: 'text-white',
    ghost: 'text-navy',
  };
  const widthClass = fullWidth ? 'w-full' : '';
  const isDisabled = disabled || isLoading;

  return (
    <Pressable
      className={`py-3 px-5 rounded-2xl flex-row items-center justify-center ${variants[variant]} ${widthClass} ${isDisabled ? 'opacity-50' : ''} ${className}`}
      disabled={isDisabled}
      {...props}>
      {isLoading ? (
        <ActivityIndicator color={variant === 'secondary' || variant === 'ghost' ? colors.navy : '#fff'} />
      ) : typeof children === 'string' ? (
        <Text className={`font-semibold ${textVariants[variant]}`}>{children}</Text>
      ) : (
        children
      )}
    </Pressable>
  );
};
