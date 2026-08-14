import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useNav } from '../context/NavContext';
import { FormationCard } from '../components/FormationCard';
import { Bell, Plus, Users, Wallet, Star } from 'lucide-react-native';
import { colors } from '../theme/colors';

export const DashboardFormateurScreen: React.FC = () => {
  const { currentUser } = useAuth();
  const { formations, users, notifications } = useData();
  const { navigate } = useNav();
  const unreadNotifs = notifications.filter((n) => !n.lu && n.userId === currentUser?.id).length;

  const myFormations = formations
    .filter((f) => f.formateurId === 'u7')
    .map((f) => ({ ...f, formateur: users.find((u) => u.id === f.formateurId) }));

  return (
    <View className="flex-1 bg-bgLight">
      <View className="bg-navy rounded-b-3xl px-6 pt-12 pb-8">
        <View className="flex-row justify-between items-start mb-6">
          <View>
            <Text className="text-white/80 text-sm">Espace Formateur</Text>
            <Text className="text-2xl font-bold text-white mb-1">{currentUser?.prenom}</Text>
          </View>
          <Pressable onPress={() => navigate('Notifications')} className="w-10 h-10 rounded-full bg-white/10 items-center justify-center relative">
            <Bell size={20} color="#fff" />
            {unreadNotifs > 0 && <View className="absolute top-2 right-2 w-2.5 h-2.5 bg-danger rounded-full border-2 border-navy" />}
          </Pressable>
        </View>

        <View className="flex-row gap-3">
          <View className="flex-1 bg-white/10 rounded-2xl p-3 items-center justify-center border border-white/10">
            <Users size={20} color={colors.success} />
            <Text className="text-xl font-bold text-white mt-1">32</Text>
            <Text className="text-[10px] text-white/70 text-center">Apprenants</Text>
          </View>
          <View className="flex-1 bg-white/10 rounded-2xl p-3 items-center justify-center border border-white/10">
            <Wallet size={20} color={colors.success} />
            <Text className="text-lg font-bold text-white mt-1">1.1M</Text>
            <Text className="text-[10px] text-white/70 text-center">Revenus (FCFA)</Text>
          </View>
          <View className="flex-1 bg-white/10 rounded-2xl p-3 items-center justify-center border border-white/10">
            <Star size={20} color={colors.success} />
            <Text className="text-xl font-bold text-white mt-1">4.4</Text>
            <Text className="text-[10px] text-white/70 text-center">Note moyenne</Text>
          </View>
        </View>
      </View>

      <ScrollView className="flex-1 px-6 py-6" contentContainerStyle={{ paddingBottom: 96 }}>
        <View className="flex-row justify-between items-center mb-6">
          <Text className="text-lg font-bold text-navy">Mes formations</Text>
          <Text className="text-orange text-xs font-semibold">Voir tout</Text>
        </View>

        <View className="flex flex-col gap-4 md:flex-row md:flex-wrap">
          {myFormations.map((formation) => (
            <View key={formation.id} className="relative w-full md:w-[48%]">
              <FormationCard formation={formation} onClick={() => navigate('FicheFormation', { formationId: formation.id })} />
              <View
                className={`absolute top-3 right-3 px-2 py-1 rounded-md ${
                  formation.statut === 'active' ? 'bg-success' : formation.statut === 'complète' ? 'bg-orange' : 'bg-gray-500'
                }`}>
                <Text className="text-white text-[10px] font-bold uppercase tracking-wider">{formation.statut}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <Pressable className="absolute bottom-24 right-6 w-14 h-14 bg-orange rounded-full shadow-lg items-center justify-center">
        <Plus size={24} color="#fff" />
      </Pressable>
    </View>
  );
};
