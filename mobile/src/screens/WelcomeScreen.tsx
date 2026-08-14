import React from 'react';
import { View, Text } from 'react-native';
import { Logo } from '../components/Logo';
import { Button } from '../components/Button';
import { useNav } from '../context/NavContext';
import { User, Building2, GraduationCap } from 'lucide-react-native';
import { colors } from '../theme/colors';

export const WelcomeScreen: React.FC = () => {
  const { navigate } = useNav();
  return (
    <View className="flex-1 bg-white px-6 pt-16 pb-8">
      <View className="items-center mb-10">
        <Logo size="md" />
      </View>

      <View className="flex-row justify-center gap-6 mb-10">
        <View className="items-center gap-2">
          <View className="w-14 h-14 rounded-full bg-blue-50 items-center justify-center">
            <User size={28} color={colors.navy} />
          </View>
          <Text className="text-xs font-semibold text-navy uppercase">Candidat</Text>
        </View>
        <View className="items-center gap-2">
          <View className="w-14 h-14 rounded-full bg-orange/10 items-center justify-center">
            <Building2 size={28} color={colors.orange} />
          </View>
          <Text className="text-xs font-semibold text-orange uppercase">Entreprise</Text>
        </View>
        <View className="items-center gap-2">
          <View className="w-14 h-14 rounded-full bg-green-50 items-center justify-center">
            <GraduationCap size={28} color={colors.success} />
          </View>
          <Text className="text-xs font-semibold text-success uppercase">Formateur</Text>
        </View>
      </View>

      <View className="items-center mb-10">
        <Text className="text-2xl font-bold text-navy mb-3 text-center">Bienvenue sur SYMPACT</Text>
        <Text className="text-textMuted text-sm px-4 text-center">
          La plateforme qui connecte les talents, les entreprises et les formateurs au Burkina Faso.
        </Text>
      </View>

      <View className="flex-1" />

      <View className="flex-row justify-between mb-10 px-2">
        <View className="items-center">
          <Text className="text-xl font-bold text-navy">2K+</Text>
          <Text className="text-xs text-textMuted">Candidats</Text>
        </View>
        <View className="w-px bg-gray-200" />
        <View className="items-center">
          <Text className="text-xl font-bold text-navy">500+</Text>
          <Text className="text-xs text-textMuted">Entreprises</Text>
        </View>
        <View className="w-px bg-gray-200" />
        <View className="items-center">
          <Text className="text-xl font-bold text-navy">150+</Text>
          <Text className="text-xs text-textMuted">Formations</Text>
        </View>
      </View>

      <View className="flex flex-col gap-4">
        <Button onPress={() => navigate('Login')}>Se connecter</Button>
        <Button variant="secondary" onPress={() => navigate('Register')}>
          Créer un compte
        </Button>
      </View>
    </View>
  );
};
