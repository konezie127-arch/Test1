import React, { useState } from 'react';
import { View, Text, ScrollView, Image } from 'react-native';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { useData } from '../context/DataContext';
import { useNav } from '../context/NavContext';
import { MapPin, Briefcase, Clock, Calendar, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react-native';
import { colors } from '../theme/colors';

export const DetailOffreScreen: React.FC = () => {
  const { params, navigate } = useNav();
  const { getOffreById, addCandidature } = useData();
  const [isApplying, setIsApplying] = useState(false);
  const offreId = params?.offreId;
  const offre = getOffreById(offreId);

  if (!offre) {
    return (
      <View className="flex-1 bg-bgLight">
        <Header title="Détail de l'offre" />
        <View className="flex-1 items-center justify-center">
          <Text>Offre introuvable</Text>
        </View>
      </View>
    );
  }

  if (offre.scoreSecurite < 50) {
    return <FraudeScreen type="fraud" offre={offre} />;
  } else if (offre.scoreSecurite < 80 && !params?.ignoreWarning) {
    return <FraudeScreen type="suspect" offre={offre} />;
  }

  const handleApply = () => {
    setIsApplying(true);
    setTimeout(async () => {
      await addCandidature(offre.id, 'c1');
      setIsApplying(false);
      navigate('MesCandidatures');
    }, 1500);
  };

  return (
    <View className="flex-1 bg-bgLight">
      <Header title="Détail de l'offre" />

      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 96 }}>
        <View className="bg-white px-6 py-6 border-b border-gray-100 items-center">
          <View className="w-20 h-20 rounded-2xl bg-gray-100 overflow-hidden border border-gray-200 mb-4">
            {offre.entreprise?.photo ? (
              <Image source={{ uri: offre.entreprise.photo }} className="w-full h-full" />
            ) : (
              <View className="w-full h-full bg-navy items-center justify-center">
                <Text className="text-white font-bold text-2xl">{offre.entreprise?.nomEntreprise?.charAt(0) || 'E'}</Text>
              </View>
            )}
          </View>
          <Text className="text-xl font-bold text-navy mb-1 text-center">{offre.poste}</Text>
          <Text className="text-orange font-medium mb-3">{offre.entreprise?.nomEntreprise}</Text>

          <View className="flex-row flex-wrap justify-center gap-2">
            <View className="flex-row items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg">
              <MapPin size={14} color={colors.textMuted} />
              <Text className="text-xs text-textMain font-medium">{offre.ville}</Text>
            </View>
            <View className="flex-row items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg">
              <Briefcase size={14} color={colors.textMuted} />
              <Text className="text-xs text-textMain font-medium">{offre.typeContrat}</Text>
            </View>
            <View className="flex-row items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg">
              <Clock size={14} color={colors.textMuted} />
              <Text className="text-xs text-textMain font-medium">{offre.salaire}</Text>
            </View>
          </View>
        </View>

        <View className="px-6 py-6 flex flex-col gap-6">
          {offre.scoreSecurite >= 80 && (
            <View className="bg-success/10 border border-success/20 rounded-2xl p-4 flex flex-col gap-3">
              <View className="flex-row items-center gap-2 mb-1">
                <CheckCircle2 size={20} color={colors.success} />
                <Text className="font-bold text-success">Entreprise de confiance</Text>
              </View>
              <View className="flex flex-col gap-2">
                <View className="flex-row items-center gap-2">
                  <CheckCircle2 size={16} color={colors.success} />
                  <Text className="text-sm text-success">Numéro IFU vérifié</Text>
                </View>
                <View className="flex-row items-center gap-2">
                  <CheckCircle2 size={16} color={colors.success} />
                  <Text className="text-sm text-success">Adresse physique confirmée</Text>
                </View>
                <View className="flex-row items-center gap-2">
                  <CheckCircle2 size={16} color={colors.success} />
                  <Text className="text-sm text-success">Aucune arnaque signalée</Text>
                </View>
              </View>
            </View>
          )}

          <View>
            <Text className="text-lg font-bold text-navy mb-3">Description du poste</Text>
            <Text className="text-sm text-textMuted leading-relaxed">{offre.description}</Text>
          </View>

          <View>
            <Text className="text-lg font-bold text-navy mb-3">Profil recherché</Text>
            <View className="flex flex-col gap-2">
              <Text className="text-sm text-textMuted">• Niveau d'expérience : {offre.niveauRequis}</Text>
              <Text className="text-sm text-textMuted">• Résider à {offre.ville} ou environs</Text>
              <Text className="text-sm text-textMuted">• Être disponible immédiatement</Text>
            </View>
          </View>

          <View className="bg-white rounded-2xl p-4 border border-gray-100 flex flex-col gap-3">
            <View className="flex-row items-center gap-3">
              <Calendar size={20} color={colors.textMuted} />
              <View>
                <Text className="text-textMuted text-xs">Publié le</Text>
                <Text className="font-medium text-navy">
                  {offre.datePublication ? new Date(offre.datePublication).toLocaleDateString('fr-FR') : '-'}
                </Text>
              </View>
            </View>
            <View className="w-full h-px bg-gray-100" />
            <View className="flex-row items-center gap-3">
              <Calendar size={20} color={colors.orange} />
              <View>
                <Text className="text-orange text-xs font-medium">Date limite</Text>
                <Text className="font-medium text-navy">{offre.dateLimite ? new Date(offre.dateLimite).toLocaleDateString('fr-FR') : '-'}</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-4">
        <Button onPress={handleApply} isLoading={isApplying}>
          Postuler maintenant
        </Button>
      </View>
    </View>
  );
};

const FraudeScreen: React.FC<{ type: 'suspect' | 'fraud'; offre: any }> = ({ type, offre }) => {
  const { navigate, goBack } = useNav();

  if (type === 'fraud') {
    return (
      <View className="flex-1 bg-danger px-6 py-12 items-center justify-center">
        <View className="w-24 h-24 bg-white/20 rounded-full items-center justify-center mb-6">
          <ShieldAlert size={48} color="#fff" />
        </View>
        <Text className="text-2xl font-bold text-white mb-4 text-center">Offre supprimée</Text>
        <Text className="text-white/90 mb-10 text-center">
          Cette offre a été identifiée comme frauduleuse par notre système de sécurité et a été retirée de la plateforme.
        </Text>
        <Button variant="secondary" className="border-white" onPress={goBack}>
          <Text className="text-white font-semibold">Retour en sécurité</Text>
        </Button>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-orange px-6 py-12 items-center justify-center">
      <View className="w-24 h-24 bg-white/20 rounded-full items-center justify-center mb-6">
        <AlertTriangle size={48} color="#fff" />
      </View>
      <Text className="text-2xl font-bold text-white mb-4 text-center">Attention : Offre suspecte</Text>
      <Text className="text-white/90 mb-8 text-center">
        Le score de sécurité de cette entreprise est faible ({offre.scoreSecurite}/100). Soyez très prudent.
      </Text>

      <View className="bg-white/10 rounded-2xl p-4 w-full mb-10">
        <Text className="font-bold text-white mb-2 text-sm">Signes d'alerte détectés :</Text>
        <View className="flex flex-col gap-1">
          <Text className="text-sm text-white/90">• Numéro IFU non vérifié</Text>
          <Text className="text-sm text-white/90">• Salaire anormalement élevé</Text>
          <Text className="text-sm text-white/90">• Demande de frais de dossier possible</Text>
        </View>
      </View>

      <View className="flex flex-col gap-3 w-full">
        <Button className="bg-white" onPress={goBack}>
          <Text className="text-orange font-semibold">Quitter cette offre</Text>
        </Button>
        <Button variant="secondary" className="border-white" onPress={() => navigate('DetailOffre', { offreId: offre.id, ignoreWarning: true })}>
          <Text className="text-white font-semibold">Voir quand même</Text>
        </Button>
        <Text className="text-white/80 text-sm font-medium mt-2 text-center underline">Signaler cette offre</Text>
      </View>
    </View>
  );
};
