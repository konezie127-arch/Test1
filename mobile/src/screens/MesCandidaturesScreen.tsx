import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { Header } from '../components/Header';
import { useData } from '../context/DataContext';
import { useNav } from '../context/NavContext';
import { Building2, ChevronRight } from 'lucide-react-native';

const TABS = ['Toutes', 'En cours', 'Entretiens', 'Historique'];

function getStatusColor(statut: string) {
  switch (statut) {
    case 'envoyée':
      return 'bg-blue-100';
    case 'vue':
      return 'bg-cyan-100';
    case 'en cours':
      return 'bg-orange/20';
    case 'entretien':
      return 'bg-purple-100';
    case 'acceptée':
      return 'bg-success/20';
    case 'refusée':
      return 'bg-danger/20';
    case 'annulée':
      return 'bg-gray-200';
    default:
      return 'bg-gray-100';
  }
}

function getStatusTextColor(statut: string) {
  switch (statut) {
    case 'envoyée':
      return 'text-blue-700';
    case 'vue':
      return 'text-cyan-700';
    case 'en cours':
      return 'text-orange';
    case 'entretien':
      return 'text-purple-700';
    case 'acceptée':
      return 'text-success';
    case 'refusée':
      return 'text-danger';
    case 'annulée':
      return 'text-gray-700';
    default:
      return 'text-gray-600';
  }
}

export const MesCandidaturesScreen: React.FC = () => {
  const { candidatures, getOffreById } = useData();
  const { navigate } = useNav();
  const [activeTab, setActiveTab] = useState('Toutes');

  const myCandidatures = candidatures.filter((c) => c.candidatId === 'c1');

  const filteredCandidatures = myCandidatures.filter((c) => {
    if (activeTab === 'Toutes') return true;
    if (activeTab === 'En cours') return ['envoyée', 'vue', 'en cours'].includes(c.statut);
    if (activeTab === 'Entretiens') return c.statut === 'entretien';
    if (activeTab === 'Historique') return ['acceptée', 'refusée', 'annulée'].includes(c.statut);
    return true;
  });

  return (
    <View className="flex-1 bg-bgLight">
      <Header title="Mes candidatures" />

      <View className="bg-white px-6 pt-4 border-b border-gray-100">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 24 }}>
          {TABS.map((tab) => (
            <Pressable key={tab} onPress={() => setActiveTab(tab)} className="pb-4 relative">
              <Text className={`text-sm font-medium ${activeTab === tab ? 'text-navy' : 'text-textMuted'}`}>{tab}</Text>
              {activeTab === tab && <View className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange rounded-t-full" />}
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        className="flex-1 px-6 py-6"
        contentContainerStyle={{ paddingBottom: 96 }}
        contentContainerClassName="gap-4 md:flex-row md:flex-wrap">
        {filteredCandidatures.length === 0 ? (
          <View className="w-full items-center justify-center py-10">
            <View className="w-16 h-16 bg-gray-100 rounded-full items-center justify-center mb-4">
              <Building2 size={32} color="#9ca3af" />
            </View>
            <Text className="text-navy font-medium">Aucune candidature</Text>
            <Text className="text-sm text-textMuted mt-1">Vous n'avez pas de candidature dans cette catégorie.</Text>
          </View>
        ) : (
          filteredCandidatures.map((cand) => {
            const offre = getOffreById(cand.offreId);
            if (!offre) return null;
            return (
              <Pressable
                key={cand.id}
                onPress={() => navigate('DetailOffre', { offreId: offre.id })}
                className="w-full md:w-[48%] bg-white rounded-2xl p-4 shadow-card flex flex-col gap-3">
                <View className="flex-row justify-between items-start">
                  <View>
                    <Text className="font-bold text-navy text-sm">{offre.poste}</Text>
                    <Text className="text-xs text-textMuted">{offre.entreprise?.nomEntreprise}</Text>
                  </View>
                  <View className={`px-2.5 py-1 rounded-md ${getStatusColor(cand.statut)}`}>
                    <Text className={`text-[10px] font-bold uppercase tracking-wider ${getStatusTextColor(cand.statut)}`}>
                      {cand.statut.charAt(0).toUpperCase() + cand.statut.slice(1)}
                    </Text>
                  </View>
                </View>

                <View className="flex-row justify-between items-center mt-2 pt-3 border-t border-gray-50">
                  <Text className="text-xs text-textMuted">
                    Postulé le {cand.dateCandidature ? new Date(cand.dateCandidature).toLocaleDateString('fr-FR') : '-'}
                  </Text>
                  <ChevronRight size={16} color="#9ca3af" />
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </View>
  );
};
