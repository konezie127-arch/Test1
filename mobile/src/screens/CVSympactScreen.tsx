import React from 'react';
import { View, Text, ScrollView, Image } from 'react-native';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { BadgeVerifie } from '../components/BadgeVerifie';
import { ScoreBar } from '../components/ScoreBar';
import { useNav } from '../context/NavContext';
import { useAuth } from '../context/AuthContext';
import { MapPin, Briefcase, Clock, Languages } from 'lucide-react-native';
import { colors } from '../theme/colors';

export const CVSympactScreen: React.FC = () => {
  const { params, navigate } = useNav();
  const { currentUser } = useAuth();
  const cvData = params?.cvData || {};
  const type = params?.type || 'A';
  const score = type === 'A' ? 85 : 60;
  const metier = type === 'A' ? cvData.metier : `Apprenti ${cvData.domaine || 'en formation'}`;

  return (
    <View className="flex-1 bg-bgLight">
      <Header title="Ton CV SYMPACT" showBack={false} />

      <ScrollView className="flex-1 px-6 py-6" contentContainerStyle={{ gap: 24 }}>
        <View className="bg-white rounded-3xl shadow-card p-6 relative overflow-hidden">
          <View className="absolute top-0 left-0 right-0 h-2 bg-orange" />

          <View className="flex-row justify-between items-start mb-6 mt-2">
            <View>
              <Text className="text-2xl font-bold text-navy mb-1">
                {currentUser?.prenom} {currentUser?.nom}
              </Text>
              <Text className="text-orange font-semibold">{metier || 'Métier non spécifié'}</Text>
            </View>
            <View className="w-16 h-16 rounded-2xl overflow-hidden bg-gray-100">
              {currentUser?.photo && <Image source={{ uri: currentUser.photo }} className="w-full h-full" />}
            </View>
          </View>

          <View className="flex flex-col gap-3 mb-6">
            <View className="flex-row items-center gap-2">
              <MapPin size={16} color={colors.textMuted} />
              <Text className="text-sm text-textMuted">{cvData.zoneDeplacement || currentUser?.ville || 'Zone non spécifiée'}</Text>
            </View>
            <View className="flex-row items-center gap-2">
              <Briefcase size={16} color={colors.textMuted} />
              <Text className="text-sm text-textMuted">{cvData.anneesExperience || cvData.niveauActuel || 'Expérience non spécifiée'}</Text>
            </View>
            <View className="flex-row items-center gap-2">
              <Clock size={16} color={colors.textMuted} />
              <Text className="text-sm text-textMuted">{cvData.disponibilite || 'Disponibilité non spécifiée'}</Text>
            </View>
          </View>

          {type === 'A' && cvData.competences?.length > 0 && (
            <View className="mb-6">
              <Text className="text-sm font-bold text-navy mb-3">Compétences</Text>
              <View className="flex-row flex-wrap gap-2">
                {cvData.competences.map((c: string) => (
                  <Text key={c} className="px-3 py-1 bg-blue-50 text-navy rounded-full text-xs font-medium overflow-hidden">
                    {c}
                  </Text>
                ))}
              </View>
            </View>
          )}

          {type === 'A' && cvData.experiences?.length > 0 && cvData.experiences[0].lieu && (
            <View className="mb-6">
              <Text className="text-sm font-bold text-navy mb-3">Expériences</Text>
              <View className="flex flex-col gap-3">
                {cvData.experiences.map((exp: any, idx: number) => (
                  <View key={idx} className="flex-row justify-between items-center border-l-2 border-orange pl-3">
                    <Text className="text-sm font-medium text-navy">{exp.lieu}</Text>
                    <Text className="text-xs text-textMuted">{exp.duree}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {cvData.langues?.length > 0 && (
            <View className="mb-6">
              <View className="flex-row items-center gap-2 mb-2">
                <Languages size={16} color={colors.navy} />
                <Text className="text-sm font-bold text-navy">Langues</Text>
              </View>
              <Text className="text-sm text-textMuted">{cvData.langues.join(', ')}</Text>
            </View>
          )}

          <View className="pt-6 border-t border-gray-100">
            <View className="flex-row justify-between items-center mb-4">
              <BadgeVerifie text="Profil vérifié par l'IA" />
            </View>
            <ScoreBar score={score} label="Score de complétion" />
          </View>
        </View>

        <View className="bg-blue-50 rounded-2xl p-4 flex-row items-start gap-3 border border-blue-100">
          <View className="w-6 h-6 rounded-full bg-navy items-center justify-center mt-0.5">
            <Text className="text-white text-xs font-bold">i</Text>
          </View>
          <Text className="text-sm text-navy flex-1">
            Ce score est basé sur tes réponses et ton expérience. Un score élevé te permet d'être recommandé en priorité aux entreprises.
          </Text>
        </View>

        <View className="mt-4 mb-8">
          <Button onPress={() => navigate('DashboardCandidat')}>Voir les offres</Button>
        </View>
      </ScrollView>
    </View>
  );
};
