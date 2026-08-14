import React from 'react';
import { View, Text, TextInput, TextInputProps } from 'react-native';

interface InputFieldProps extends TextInputProps {
  label: string;
  error?: string;
  rightIcon?: React.ReactNode;
  className?: string;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  error,
  rightIcon,
  className = '',
  ...props
}) => {
  return (
    <View className={`flex flex-col gap-1.5 ${className}`}>
      <Text className="text-sm font-medium text-navy ml-1">{label}</Text>
      <View className="relative justify-center">
        <TextInput
          className={`w-full bg-bgLight border ${error ? 'border-danger' : 'border-transparent'} rounded-2xl px-4 py-3.5 text-textMain`}
          placeholderTextColor="#6B7280"
          {...props}
        />
        {rightIcon && <View className="absolute right-4">{rightIcon}</View>}
      </View>
      {error && <Text className="text-xs text-danger ml-1">{error}</Text>}
    </View>
  );
};
