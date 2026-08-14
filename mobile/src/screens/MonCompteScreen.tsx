import React from 'react';
import { View, Text, ScrollView, Pressable, Image } from 'react-native';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { useNav } from '../context/NavContext';
import { User, Settings, Shield, HelpCircle, LogOut, ChevronRight, BarChart2 } from 'lucide-react-native';
import { colors } from '../theme/colors';

export const MonCompteScreen: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const { navigate } = useNav();

  const handleLogout = () => {
    logout();
    navigate('Welcome');
  };

  return (
    <View className="flex-1 bg-bgLight">
      <Header title="Mon Profil" showBack={false} />

      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 96 }}>
        <View className="bg-white px-6 py-8 border-b border-gray-100 items-center">
          <View className="w-24 h-24 rounded-full bg-gray-100 overflow-hidden border-4 border-white mb-4 relative">
            {currentUser?.photo ? (
              <Image source={{ uri: currentUser.photo }} className="w-full h-full" />
            ) : (
              <View className="w-full h-full bg-navy items-center justify-center">
                <Text className="text-white font-bold text-3xl">{currentUser?.prenom?.charAt(0)}</Text>
              </View>
            )}
            <View className="absolute bottom-0 right-0 w-8 h-8 bg-orange rounded-full border-2 border-white items-center justify-center">
              <User size={16} color="#fff" />
            </View>
          </View>
          <Text className="text-xl font-bold text-navy">
            {currentUser?.prenom} {currentUser?.nom}
          </Text>
          <Text className="text-sm text-textMuted mt-1">{currentUser?.telephone}</Text>
          <View className="mt-3 bg-blue-50 px-3 py-1 rounded-full">
            <Text className="text-xs font-medium text-navy uppercase tracking-wider">
              Profil {currentUser?.typeProfile}
            </Text>
          </View>
        </View>

        <View className="px-6 py-6 flex flex-col gap-6">
          <View className="bg-white rounded-2xl shadow-card overflow-hidden">
            <Pressable onPress={() => navigate('RapportData')} className="flex-row items-center justify-between p-4">
              <View className="flex-row items-center gap-3">
                <View className="w-10 h-10 rounded-full bg-orange/10 items-center justify-center">
                  <BarChart2 size={20} color={colors.orange} />
                </View>
                <View>
                  <Text className="font-bold text-navy text-sm">Marché de l'emploi</Text>
                  <Text className="text-xs text-textMuted">Voir les statistiques du Burkina</Text>
                </View>
              </View>
              <ChevronRight size={20} color="#9ca3af" />
            </Pressable>
          </View>

          <View className="bg-white rounded-2xl shadow-card overflow-hidden flex flex-col">
            <Pressable className="flex-row items-center justify-between p-4 border-b border-gray-50">
              <View className="flex-row items-center gap-3">
                <View className="w-10 h-10 rounded-full bg-gray-50 items-center justify-center">
                  <User size={20} color={colors.navy} />
                </View>
                <Text className="font-medium text-navy text-sm">Informations personnelles</Text>
              </View>
              <ChevronRight size={20} color="#9ca3af" />
            </Pressable>

            <Pressable className="flex-row items-center justify-between p-4 border-b border-gray-50">
              <View className="flex-row items-center gap-3">
                <View className="w-10 h-10 rounded-full bg-gray-50 items-center justify-center">
                  <Settings size={20} color={colors.navy} />
                </View>
                <Text className="font-medium text-navy text-sm">Préférences</Text>
              </View>
              <ChevronRight size={20} color="#9ca3af" />
            </Pressable>

            <Pressable className="flex-row items-center justify-between p-4">
              <View className="flex-row items-center gap-3">
                <View className="w-10 h-10 rounded-full bg-gray-50 items-center justify-center">
                  <Shield size={20} color={colors.navy} />
                </View>
                <Text className="font-medium text-navy text-sm">Sécurité et mot de passe</Text>
              </View>
              <ChevronRight size={20} color="#9ca3af" />
            </Pressable>
          </View>

          <View className="bg-white rounded-2xl shadow-card overflow-hidden flex flex-col">
            <Pressable className="flex-row items-center justify-between p-4">
              <View className="flex-row items-center gap-3">
                <View className="w-10 h-10 rounded-full bg-gray-50 items-center justify-center">
                  <HelpCircle size={20} color={colors.navy} />
                </View>
                <Text className="font-medium text-navy text-sm">Aide et support</Text>
              </View>
              <ChevronRight size={20} color="#9ca3af" />
            </Pressable>
          </View>

          <Button variant="ghost" className="mt-4 flex-row items-center gap-2" onPress={handleLogout}>
            <View className="flex-row items-center gap-2">
              <LogOut size={20} color={colors.danger} />
              <Text className="text-danger font-semibold">Se déconnecter</Text>
            </View>
          </Button>

          <Text className="text-center text-xs text-textMuted mt-4">SYMPACT v1.0.0</Text>
        </View>
      </ScrollView>
    </View>
  );
};
