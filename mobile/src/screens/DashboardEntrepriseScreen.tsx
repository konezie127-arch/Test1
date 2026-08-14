import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useNav } from '../context/NavContext';
import { ProfilCard } from '../components/ProfilCard';
import { Bell, Plus, Users, FileText, Eye } from 'lucide-react-native';
import { colors } from '../theme/colors';

export const DashboardEntrepriseScreen: React.FC = () => {
  const { currentUser } = useAuth();
  const { candidats, users, notifications } = useData();
  const { navigate } = useNav();
  const unreadNotifs = notifications.filter((n) => !n.lu && n.userId === currentUser?.id).length;

  const topProfiles = candidats
    .map((c) => ({ ...c, user: users.find((u) => u.id === c.userId), matchScore: Math.floor(Math.random() * 20) + 80 }))
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 5);

  return (
    <View className="flex-1 bg-bgLight">
      <View className="bg-navy rounded-b-3xl px-6 pt-12 pb-8">
        <View className="flex-row justify-between items-start mb-6">
          <View>
            <Text className="text-white/80 text-sm">Espace Recruteur</Text>
            <Text className="text-2xl font-bold text-white mb-1">{currentUser?.prenom}</Text>
            <View className="flex-row items-center gap-1.5 bg-success/20 px-2 py-1 rounded-md self-start">
              <View className="w-2 h-2 rounded-full bg-success" />
              <Text className="text-xs text-white font-medium">Entreprise Vérifiée</Text>
            </View>
          </View>
          <Pressable onPress={() => navigate('Notifications')} className="w-10 h-10 rounded-full bg-white/10 items-center justify-center relative">
            <Bell size={20} color="#fff" />
            {unreadNotifs > 0 && <View className="absolute top-2 right-2 w-2.5 h-2.5 bg-danger rounded-full border-2 border-navy" />}
          </Pressable>
        </View>

        <View className="flex-row gap-3">
          <View className="flex-1 bg-white/10 rounded-2xl p-3 items-center justify-center border border-white/10">
            <FileText size={20} color={colors.orange} />
            <Text className="text-xl font-bold text-white mt-1">3</Text>
            <Text className="text-[10px] text-white/70 text-center">Offres actives</Text>
          </View>
          <View className="flex-1 bg-white/10 rounded-2xl p-3 items-center justify-center border border-white/10">
            <Users size={20} color={colors.orange} />
            <Text className="text-xl font-bold text-white mt-1">12</Text>
            <Text className="text-[10px] text-white/70 text-center">Candidatures</Text>
          </View>
          <View className="flex-1 bg-white/10 rounded-2xl p-3 items-center justify-center border border-white/10">
            <Eye size={20} color={colors.orange} />
            <Text className="text-xl font-bold text-white mt-1">45</Text>
            <Text className="text-[10px] text-white/70 text-center">Vues profil</Text>
          </View>
        </View>
      </View>

      <ScrollView className="flex-1 px-6 py-6" contentContainerStyle={{ paddingBottom: 96 }}>
        <Pressable onPress={() => navigate('PublierOffre')} className="bg-orange rounded-2xl p-4 shadow-soft flex-row items-center justify-center gap-2 mb-8">
          <Plus size={20} color="#fff" />
          <Text className="font-bold text-white">Publier une nouvelle offre</Text>
        </Pressable>

        <View className="flex-row justify-between items-end mb-4">
          <View>
            <Text className="text-lg font-bold text-navy">Top profils suggérés</Text>
            <Text className="text-xs text-textMuted">Sélectionnés par notre IA</Text>
          </View>
          <Text className="text-orange text-xs font-semibold">Voir tout</Text>
        </View>

        <View className="flex flex-col gap-4 md:flex-row md:flex-wrap">
          {topProfiles.map((profil) => (
            <View key={profil.id} className="w-full md:w-[48%]">
              <ProfilCard profil={profil} matchScore={profil.matchScore} />
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};
