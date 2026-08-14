import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { Header } from '../components/Header';
import { TrendingUp, Briefcase, MapPin } from 'lucide-react-native';
import { colors } from '../theme/colors';

const TOP_METIERS = [
  { name: 'Maçonnerie', percent: 85 },
  { name: 'Vente', percent: 70 },
  { name: 'Mécanique', percent: 60 },
  { name: 'Informatique', percent: 45 },
  { name: 'Couture', percent: 30 },
];

const SECTEURS = [
  { name: 'BTP & Artisanat', percent: 40, color: colors.navy },
  { name: 'Commerce', percent: 30, color: colors.orange },
  { name: 'Services', percent: 20, color: colors.success },
  { name: 'Autres', percent: 10, color: '#E2E8F0' },
];

export const RapportDataScreen: React.FC = () => {
  return (
    <View className="flex-1 bg-bgLight">
      <Header title="Marché de l'emploi" />

      <ScrollView className="flex-1 px-6 py-6" contentContainerStyle={{ paddingBottom: 96, gap: 24 }}>
        <View className="flex-row gap-4">
          <View className="flex-1 bg-white p-4 rounded-2xl shadow-card flex flex-col gap-2">
            <View className="w-8 h-8 rounded-full bg-blue-50 items-center justify-center">
              <TrendingUp size={16} color={colors.navy} />
            </View>
            <Text className="text-xl font-bold text-navy">+18%</Text>
            <Text className="text-[10px] text-textMuted">Offres ce mois</Text>
          </View>
          <View className="flex-1 bg-white p-4 rounded-2xl shadow-card flex flex-col gap-2">
            <View className="w-8 h-8 rounded-full bg-orange/10 items-center justify-center">
              <Briefcase size={16} color={colors.orange} />
            </View>
            <Text className="text-xl font-bold text-navy">85 000</Text>
            <Text className="text-[10px] text-textMuted">Salaire moyen (FCFA)</Text>
          </View>
        </View>

        <View className="bg-white p-5 rounded-2xl shadow-card">
          <Text className="font-bold text-navy mb-4">Top 5 métiers en demande</Text>
          <View className="flex flex-col gap-3">
            {TOP_METIERS.map((item) => (
              <View key={item.name} className="flex flex-col gap-1">
                <View className="flex-row justify-between">
                  <Text className="text-xs font-medium text-navy">{item.name}</Text>
                  <Text className="text-xs font-medium text-textMuted">{item.percent}%</Text>
                </View>
                <View className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                  <View className="h-full bg-orange rounded-full" style={{ width: `${item.percent}%` }} />
                </View>
              </View>
            ))}
          </View>
        </View>

        <View className="bg-white p-5 rounded-2xl shadow-card">
          <Text className="font-bold text-navy mb-6">Répartition par secteur</Text>
          <View className="h-3 w-full flex-row rounded-full overflow-hidden mb-4">
            {SECTEURS.map((s) => (
              <View key={s.name} style={{ width: `${s.percent}%`, backgroundColor: s.color }} />
            ))}
          </View>
          <View className="flex flex-col gap-2">
            {SECTEURS.map((s) => (
              <View key={s.name} className="flex-row items-center gap-2">
                <View className="w-3 h-3 rounded-sm" style={{ backgroundColor: s.color }} />
                <Text className="text-xs text-textMuted flex-1">{s.name}</Text>
                <Text className="text-xs font-bold text-navy">{s.percent}%</Text>
              </View>
            ))}
          </View>
        </View>

        <View className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex-row gap-3 items-start">
          <MapPin size={20} color={colors.navy} />
          <Text className="text-sm text-navy flex-1">
            <Text className="font-bold">Ouagadougou</Text> concentre 65% des offres d'emploi, suivie par{' '}
            <Text className="font-bold">Bobo-Dioulasso</Text> (20%).
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};
