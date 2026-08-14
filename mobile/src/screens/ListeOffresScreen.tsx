import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, Pressable } from 'react-native';
import { Header } from '../components/Header';
import { OffreCard } from '../components/OffreCard';
import { useData } from '../context/DataContext';
import { useNav } from '../context/NavContext';
import { Search, SlidersHorizontal } from 'lucide-react-native';
import { colors } from '../theme/colors';

const FILTERS = ['Tous', 'Ouagadougou', 'Bobo-Dioulasso', 'CDI', 'CDD'];

export const ListeOffresScreen: React.FC = () => {
  const { getOffresWithScore } = useData();
  const { navigate } = useNav();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('Tous');

  const allOffres = getOffresWithScore('c1');

  const filteredOffres = allOffres.filter((offre) => {
    const matchesSearch =
      offre.poste.toLowerCase().includes(searchQuery.toLowerCase()) ||
      offre.entreprise?.nomEntreprise?.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (activeFilter === 'Tous') return true;
    if (activeFilter === 'Ouagadougou' || activeFilter === 'Bobo-Dioulasso') return offre.ville === activeFilter;
    if (activeFilter === 'CDI' || activeFilter === 'CDD') return offre.typeContrat === activeFilter;
    return true;
  });

  return (
    <View className="flex-1 bg-bgLight">
      <Header title="Offres d'emploi" />

      <View className="px-6 py-4 bg-white border-b border-gray-100 flex flex-col gap-4">
        <View className="flex-row gap-2">
          <View className="flex-1 bg-bgLight rounded-2xl px-4 py-3 flex-row items-center gap-3 border border-gray-100">
            <Search size={20} color={colors.textMuted} />
            <TextInput
              placeholder="Rechercher..."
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
          {filteredOffres.length} offre{filteredOffres.length > 1 ? 's' : ''} trouvée{filteredOffres.length > 1 ? 's' : ''}
        </Text>

        {filteredOffres.map((offre) => (
          <View key={offre.id} className="w-full md:w-[48%]">
            <OffreCard offre={offre} showScore onClick={() => navigate('DetailOffre', { offreId: offre.id })} />
          </View>
        ))}

        {filteredOffres.length === 0 && (
          <View className="w-full items-center justify-center py-10">
            <View className="w-16 h-16 bg-gray-100 rounded-full items-center justify-center mb-4">
              <Search size={32} color="#9ca3af" />
            </View>
            <Text className="text-navy font-medium">Aucune offre trouvée</Text>
            <Text className="text-sm text-textMuted mt-1">Essayez de modifier vos filtres</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};
