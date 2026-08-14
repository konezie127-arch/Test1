import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Header } from '../components/Header';
import { InputField } from '../components/InputField';
import { Button } from '../components/Button';
import { Logo } from '../components/Logo';
import { useNav } from '../context/NavContext';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff } from 'lucide-react-native';
import { colors } from '../theme/colors';

function homeScreenFor(profileType?: string | null) {
  if (profileType === 'entreprise') return 'DashboardEntreprise';
  if (profileType === 'formateur') return 'DashboardFormateur';
  return 'DashboardCandidat';
}

export const LoginScreen: React.FC = () => {
  const { navigate } = useNav();
  const { login } = useAuth();
  const [phone, setPhone] = useState('70123456');
  const [password, setPassword] = useState('123456');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!phone || !password) {
      setError('Veuillez remplir tous les champs');
      return;
    }
    setError('');
    setLoading(true);
    const result = await login(phone, password);
    setLoading(false);
    if (!result.ok) {
      setError(result.message || 'Numéro ou mot de passe incorrect');
      return;
    }
    navigate(homeScreenFor(result.profileType));
  };

  return (
    <View className="flex-1 bg-white">
      <Header title="Connexion" />

      <View className="flex-1 px-6 pt-8 pb-6 flex flex-col">
        <View className="items-center mb-10">
          <Logo size="sm" />
        </View>

        <View className="flex flex-col gap-5 mb-4">
          <InputField
            label="Numéro de téléphone"
            placeholder="70 12 34 56"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />

          <InputField
            label="Mot de passe"
            placeholder="••••••••"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
            rightIcon={
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={20} color={colors.textMuted} /> : <Eye size={20} color={colors.textMuted} />}
              </Pressable>
            }
          />
        </View>

        {!!error && <Text className="text-danger text-sm mb-4 text-center">{error}</Text>}

        <View className="items-end mb-8">
          <Pressable>
            <Text className="text-orange text-sm font-medium">Mot de passe oublié ?</Text>
          </Pressable>
        </View>

        <Button onPress={handleLogin} isLoading={loading} className="mb-6">
          Se connecter
        </Button>

        <View className="relative items-center justify-center mb-6">
          <View className="absolute w-full h-px bg-gray-200" />
          <Text className="bg-white px-4 text-sm text-textMuted font-medium">OU</Text>
        </View>

        <Button variant="secondary" onPress={() => navigate('OTP', { phone, mode: 'login' })}>
          Recevoir un code par SMS
        </Button>

        <View className="flex-1" />

        <View className="items-center flex-row justify-center gap-1">
          <Text className="text-textMuted text-sm">Pas encore de compte ? </Text>
          <Pressable onPress={() => navigate('Register')}>
            <Text className="text-orange font-semibold text-sm">Créer un compte</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};
