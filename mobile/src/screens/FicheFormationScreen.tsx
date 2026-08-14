import React, { useState } from 'react';
import { View, Text, ScrollView, Image, Alert } from 'react-native';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { PaymentModal } from '../components/PaymentModal';
import { useData } from '../context/DataContext';
import { useNav } from '../context/NavContext';
import { MapPin, Clock, Star, Users } from 'lucide-react-native';
import { colors } from '../theme/colors';

const COVER_COLORS = ['bg-blue-500', 'bg-orange', 'bg-success', 'bg-purple-500', 'bg-pink-500'];

export const FicheFormationScreen: React.FC = () => {
  const { params, navigate } = useNav();
  const { formations, users } = useData();
  const [showPayment, setShowPayment] = useState(false);
  const formationId = params?.formationId || 'f1';
  const rawFormation = formations.find((f) => f.id === formationId);

  if (!rawFormation) {
    return (
      <View className="flex-1 bg-bgLight">
        <Header title="Détail formation" />
        <View className="flex-1 items-center justify-center">
          <Text>Formation introuvable</Text>
        </View>
      </View>
    );
  }

  const formation = { ...rawFormation, formateur: users.find((u) => u.id === rawFormation.formateurId) };
  const coverColor = COVER_COLORS[formation.titre.length % COVER_COLORS.length];

  const handlePaymentSuccess = () => {
    setShowPayment(false);
    Alert.alert('Inscription réussie !');
    navigate('CatalogueFormations');
  };

  const numericPrice = parseInt(String(formation.prix).replace(/\D/g, ''), 10) || 0;
  const placesRestantes =
    formation.nombreMaxApprenants != null && formation.nombreInscrits != null
      ? formation.nombreMaxApprenants - formation.nombreInscrits
      : null;

  return (
    <View className="flex-1 bg-bgLight relative">
      <Header title="Détail formation" />

      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 96 }}>
        <View className={`h-40 ${coverColor} relative`}>
          <View className="absolute -bottom-10 left-6 w-20 h-20 rounded-2xl bg-white p-1 shadow-md">
            <View className="w-full h-full rounded-xl bg-gray-100 overflow-hidden">
              {formation.formateur?.photo ? (
                <Image source={{ uri: formation.formateur.photo }} className="w-full h-full" />
              ) : (
                <View className="w-full h-full bg-navy items-center justify-center">
                  <Text className="text-white font-bold">{formation.formateur?.prenom?.charAt(0)}</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        <View className="px-6 pt-14 pb-6 flex flex-col gap-6">
          <View>
            <Text className="bg-blue-50 text-navy px-2 py-1 rounded-md text-xs font-medium mb-2 self-start overflow-hidden">
              {formation.domaine}
            </Text>
            <Text className="text-xl font-bold text-navy mb-1 leading-tight">{formation.titre}</Text>
            <Text className="text-sm text-textMuted">
              Par <Text className="font-medium text-navy">{formation.formateur?.prenom} {formation.formateur?.nom}</Text>
            </Text>
          </View>

          <View className="flex-row flex-wrap gap-3">
            <View className="bg-white p-3 rounded-2xl border border-gray-100 flex-row items-center gap-3" style={{ width: '47%' }}>
              <View className="w-10 h-10 rounded-full bg-orange/10 items-center justify-center">
                <Clock size={20} color={colors.orange} />
              </View>
              <View>
                <Text className="text-[10px] text-textMuted">Durée</Text>
                <Text className="text-sm font-bold text-navy">{formation.duree}</Text>
              </View>
            </View>
            <View className="bg-white p-3 rounded-2xl border border-gray-100 flex-row items-center gap-3" style={{ width: '47%' }}>
              <View className="w-10 h-10 rounded-full bg-blue-50 items-center justify-center">
                <MapPin size={20} color={colors.navy} />
              </View>
              <View>
                <Text className="text-[10px] text-textMuted">Lieu</Text>
                <Text className="text-sm font-bold text-navy" numberOfLines={1}>
                  {formation.lieu}
                </Text>
              </View>
            </View>
            <View className="bg-white p-3 rounded-2xl border border-gray-100 flex-row items-center gap-3" style={{ width: '47%' }}>
              <View className="w-10 h-10 rounded-full bg-green-50 items-center justify-center">
                <Users size={20} color={colors.success} />
              </View>
              <View>
                <Text className="text-[10px] text-textMuted">Places</Text>
                <Text className="text-sm font-bold text-navy">{placesRestantes != null ? `${placesRestantes} restantes` : '-'}</Text>
              </View>
            </View>
            <View className="bg-white p-3 rounded-2xl border border-gray-100 flex-row items-center gap-3" style={{ width: '47%' }}>
              <View className="w-10 h-10 rounded-full bg-yellow-50 items-center justify-center">
                <Star size={20} color="#eab308" />
              </View>
              <View>
                <Text className="text-[10px] text-textMuted">Note</Text>
                <Text className="text-sm font-bold text-navy">{formation.noteMoyenne != null ? `${formation.noteMoyenne}/5` : '-'}</Text>
              </View>
            </View>
          </View>

          <View>
            <Text className="text-lg font-bold text-navy mb-3">À propos</Text>
            <Text className="text-sm text-textMuted leading-relaxed">{formation.description}</Text>
          </View>

          <View>
            <Text className="text-lg font-bold text-navy mb-3">Programme</Text>
            <View className="flex flex-col gap-3">
              {(formation.listeProgramme || []).map((prog: string, idx: number) => (
                <View key={idx} className="flex-row items-start gap-3">
                  <View className="w-6 h-6 rounded-full bg-navy items-center justify-center mt-0.5">
                    <Text className="text-white text-xs font-bold">{idx + 1}</Text>
                  </View>
                  <Text className="text-sm text-textMain flex-1 pt-0.5">{prog}</Text>
                </View>
              ))}
            </View>
          </View>

          <View>
            <Text className="text-lg font-bold text-navy mb-3">Avis (12)</Text>
            <View className="bg-white p-4 rounded-2xl border border-gray-100 flex flex-col gap-2">
              <View className="flex-row justify-between items-center">
                <Text className="font-bold text-sm text-navy">Moussa K.</Text>
                <View className="flex-row gap-0.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} size={12} color={colors.orange} fill={colors.orange} />
                  ))}
                </View>
              </View>
              <Text className="text-xs text-textMuted">Excellente formation, très pratique. Le formateur explique très bien.</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-4 flex-row items-center gap-4">
        <View className="flex-1">
          <Text className="text-xs text-textMuted">Prix total</Text>
          <Text className="text-xl font-bold text-navy">{formation.prix}</Text>
        </View>
        <View style={{ flex: 2 }}>
          <Button onPress={() => setShowPayment(true)} disabled={formation.statut === 'complète'}>
            {formation.statut === 'complète' ? 'Formation complète' : "S'inscrire"}
          </Button>
        </View>
      </View>

      {showPayment && <PaymentModal amount={numericPrice} onClose={() => setShowPayment(false)} onSuccess={handlePaymentSuccess} />}
    </View>
  );
};
