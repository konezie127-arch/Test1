import React, { useEffect, useState, useRef } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { useNav } from '../context/NavContext';
import { useAuth } from '../context/AuthContext';
import { MessageSquare } from 'lucide-react-native';
import { colors } from '../theme/colors';

function homeScreenFor(profileType?: string | null) {
  if (profileType === 'entreprise') return 'DashboardEntreprise';
  if (profileType === 'formateur') return 'DashboardFormateur';
  return 'DashboardCandidat';
}

export const OTPScreen: React.FC = () => {
  const { params, navigate } = useNav();
  const { requestLoginOtp, verifyLoginOtp, verifyRegistrationOtp } = useAuth();
  const phone = params?.phone || '70123456';
  const mode: 'login' | 'register' = params?.mode || 'login';
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(45);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const inputsRef = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    if (mode === 'login') requestLoginOtp(phone);
  }, []);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer((t) => t - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handleChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const newCode = [...code];
    newCode[index] = digit;
    setCode(newCode);
    if (digit && index < 5) inputsRef.current[index + 1]?.focus();
  };

  const handleKeyPress = (index: number, key: string) => {
    if (key === 'Backspace' && !code[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const isComplete = code.every((digit) => digit !== '');

  const handleVerify = async () => {
    if (!isComplete) return;
    setError('');
    setLoading(true);
    const fullCode = code.join('');
    const result = mode === 'register' ? await verifyRegistrationOtp(phone, fullCode) : await verifyLoginOtp(phone, fullCode);
    setLoading(false);
    if (!result.ok) {
      if (mode === 'login') {
        navigate('Register', { phone });
      } else {
        setError(result.message || 'Code invalide');
      }
      return;
    }
    navigate(homeScreenFor(result.profileType));
  };

  return (
    <View className="flex-1 bg-white">
      <Header title="Vérification" />

      <View className="flex-1 px-6 pt-10 pb-6 items-center">
        <View className="w-16 h-16 bg-blue-50 rounded-full items-center justify-center mb-8">
          <MessageSquare size={32} color={colors.navy} />
        </View>

        <Text className="text-lg font-medium text-center text-navy mb-2">
          Un code de vérification à 6 chiffres a été envoyé au
        </Text>
        <Text className="text-xl font-bold text-navy mb-10">
          +226 {phone.replace(/\D/g, '').replace(/(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4')}
        </Text>

        <View className="flex-row gap-2 justify-center mb-10 w-full">
          {code.map((digit, index) => (
            <TextInput
              key={index}
              ref={(el) => (inputsRef.current[index] = el)}
              keyboardType="number-pad"
              className="w-12 h-14 border-2 border-gray-200 rounded-xl text-center text-2xl font-bold text-navy"
              value={digit}
              onChangeText={(v) => handleChange(index, v)}
              onKeyPress={(e) => handleKeyPress(index, e.nativeEvent.key)}
              maxLength={1}
            />
          ))}
        </View>

        {!!error && <Text className="text-danger text-sm mb-6 text-center">{error}</Text>}

        <Pressable disabled={timer > 0} onPress={() => { setTimer(45); if (mode === 'login') requestLoginOtp(phone); }}>
          <Text className={`text-sm font-medium mb-10 ${timer > 0 ? 'text-textMuted' : 'text-orange'}`}>
            Renvoyer le code {timer > 0 ? `(00:${timer.toString().padStart(2, '0')})` : ''}
          </Text>
        </Pressable>

        <Button fullWidth disabled={!isComplete} isLoading={loading} onPress={handleVerify}>
          Vérifier
        </Button>
      </View>
    </View>
  );
};
