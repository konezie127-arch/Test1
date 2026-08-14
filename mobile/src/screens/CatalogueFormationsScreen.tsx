import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, Pressable } from 'react-native';
import { Header } from '../components/Header';
import { FormationCard } from '../components/FormationCard';
import { useData } from '../context/DataContext';
import { useNav } from '../context/NavContext';
import { Search, SlidersHorizontal } from 'lucide-react-native';
import { colors } from '../theme/colors';

const FILTERS = ['Tous', 'Informatique', 'Artisanat', 'Commerce', 'En ligne'];

export const CatalogueFormationsScreen: React.FC = () => {
  const { formations, users } = useData();
  const { navigate } = useNav();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('Tous');

  const allFormations = formations.map((f) => ({ ...f, formateur: users.find((u) => u.id === f.formateurId) }));

  const filteredFormations = allFormations.filter((f) => {
    const matchesSearch = f.titre.toLowerCase().includes(searchQuery.toLowerCase()) || f.domaine.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (activeFilter === 'Tous') return true;
    if (activeFilter === 'En ligne') return f.lieu === 'En ligne';
    return f.domaine === activeFilter;
  });

  return (
    <View className="flex-1 bg-bgLight">
      <Header title="Catalogue des formations" />

      <View className="px-6 py-4 bg-white border-b border-gray-100 flex flex-col gap-4">
        <View className="flex-row gap-2">
          <View className="flex-1 bg-bgLight rounded-2xl px-4 py-3 flex-row items-center gap-3 border border-gray-100">
            <Search size={20} color={colors.textMuted} />
            <TextInput
              placeholder="Rechercher une formation..."
              className="text-sm flex-1 text-textMain"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <Pressable className="w-12 h-12 bg-navy rounded-2xl items-center justify-center">
            <SlidersHorizontal size={20} color="#fff" />
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {FILTERS.map((f) => (
            <Pressable
              key={f}
              onPress={() => setActiveFilter(f)}
              className={`px-4 py-1.5 rounded-full border ${activeFilter === f ? 'bg-navy border-navy' : 'bg-white border-gray-200'}`}>
              <Text className={`text-xs font-medium ${activeFilter === f ? 'text-white' : 'text-textMuted'}`}>{f}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <ScrollView className="flex-1 px-6 py-6" contentContainerStyle={{ paddingBottom: 96 }} contentContainerClassName="gap-4 md:flex-row md:flex-wrap">
        <Text className="text-sm text-textMuted font-medium mb-1 w-full">
          {filteredFormations.length} formation{filteredFormations.length > 1 ? 's' : ''} trouvée{filteredFormations.length > 1 ? 's' : ''}
        </Text>

        {filteredFormations.map((formation) => (
          <View key={formation.id} className="w-full md:w-[48%]">
            <FormationCard formation={formation} onClick={() => navigate('FicheFormation', { formationId: formation.id })} />
          </View>
        ))}
      </ScrollView>
    </View>
  );
};
