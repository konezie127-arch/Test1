import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useNav } from '../context/NavContext';
import { OffreCard } from '../components/OffreCard';
import { Bell, Search, Briefcase, MapPin } from 'lucide-react-native';
import { colors } from '../theme/colors';

export const DashboardCandidatScreen: React.FC = () => {
  const { currentUser } = useAuth();
  const { getOffresWithScore, notifications } = useData();
  const { navigate } = useNav();
  const offres = getOffresWithScore('c1').slice(0, 5);
  const unreadNotifs = notifications.filter((n) => !n.lu && n.userId === currentUser?.id).length;

  return (
    <View className="flex-1 bg-bgLight">
      <View className="bg-navy rounded-b-3xl px-6 pt-12 pb-8">
        <View className="flex-row justify-between items-center mb-6">
          <View>
            <Text className="text-white/80 text-sm">Bonjour,</Text>
            <Text className="text-2xl font-bold text-white">{currentUser?.prenom || 'Candidat'} 👋</Text>
          </View>
          <Pressable onPress={() => navigate('Notifications')} className="w-10 h-10 rounded-full bg-white/10 items-center justify-center relative">
            <Bell size={20} color="#fff" />
            {unreadNotifs > 0 && <View className="absolute top-2 right-2 w-2.5 h-2.5 bg-danger rounded-full border-2 border-navy" />}
          </Pressable>
        </View>

        <Pressable onPress={() => navigate('ListeOffres')} className="bg-white rounded-2xl px-4 py-3.5 flex-row items-center gap-3 shadow-soft">
          <Search size={20} color={colors.textMuted} />
          <Text className="text-textMuted text-sm flex-1">Rechercher un emploi, un métier...</Text>
        </Pressable>
      </View>

      <ScrollView className="flex-1 px-6 py-6" contentContainerStyle={{ paddingBottom: 96 }}>
        <View className="flex-row gap-4 mb-8">
          <Pressable onPress={() => navigate('ListeOffres')} className="flex-1 bg-white p-4 rounded-2xl shadow-card items-center gap-2">
            <View className="w-10 h-10 rounded-full bg-blue-50 items-center justify-center">
              <Briefcase size={20} color={colors.navy} />
            </View>
            <Text className="text-xs font-semibold text-navy">Toutes les offres</Text>
          </Pressable>
          <Pressable onPress={() => navigate('MesCandidatures')} className="flex-1 bg-white p-4 rounded-2xl shadow-card items-center gap-2">
            <View className="w-10 h-10 rounded-full bg-orange/10 items-center justify-center">
              <MapPin size={20} color={colors.orange} />
            </View>
            <Text className="text-xs font-semibold text-navy">Mes candidatures</Text>
          </Pressable>
        </View>

        <View className="flex-row justify-between items-end mb-4">
          <View>
            <Text className="text-lg font-bold text-navy">Recommandées par l'IA</Text>
            <Text className="text-xs text-textMuted">Basé sur ton profil</Text>
          </View>
          <Pressable onPress={() => navigate('ListeOffres')}>
            <Text className="text-orange text-xs font-semibold">Voir tout</Text>
          </Pressable>
        </View>

        <View className="flex flex-col gap-4 md:flex-row md:flex-wrap">
          {offres.map((offre) => (
            <View key={offre.id} className="w-full md:w-[48%]">
              <OffreCard offre={offre} showScore onClick={() => navigate('DetailOffre', { offreId: offre.id })} />
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};
