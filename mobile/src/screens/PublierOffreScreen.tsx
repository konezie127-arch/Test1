import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, Pressable, Alert } from 'react-native';
import { Header } from '../components/Header';
import { InputField } from '../components/InputField';
import { Button } from '../components/Button';
import { PaymentModal } from '../components/PaymentModal';
import { useNav } from '../context/NavContext';

const CONTRATS = ['CDI', 'CDD', 'Stage', 'Journalier', 'Freelance'];
const NIVEAUX = ['Débutant', '1-3 ans', '3-5 ans', '+5 ans'];

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} className={`px-3 py-1.5 rounded-full border ${active ? 'bg-navy border-navy' : 'bg-bgLight border-gray-200'}`}>
      <Text className={`text-xs font-medium ${active ? 'text-white' : 'text-textMuted'}`}>{label}</Text>
    </Pressable>
  );
}

export const PublierOffreScreen: React.FC = () => {
  const { navigate } = useNav();
  const [showPayment, setShowPayment] = useState(false);
  const [formData, setFormData] = useState({
    poste: '',
    salaire: '',
    niveau: '',
    contrat: '',
    description: '',
    ville: '',
    dateLimite: '',
  });

  const handleChange = (field: string, value: string) => setFormData((prev) => ({ ...prev, [field]: value }));

  const handlePublish = () => {
    if (!formData.poste || !formData.description || !formData.ville) {
      Alert.alert('Champs requis', 'Veuillez remplir les champs obligatoires');
      return;
    }
    setShowPayment(true);
  };

  const handlePaymentSuccess = () => {
    setShowPayment(false);
    navigate('DashboardEntreprise');
  };

  return (
    <View className="flex-1 bg-white relative">
      <Header title="Publier une offre" />

      <ScrollView className="flex-1 px-6 py-6" contentContainerStyle={{ paddingBottom: 128, gap: 20 }}>
        <View className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
          <Text className="text-sm text-navy font-medium">
            La publication d'une offre coûte <Text className="font-bold text-orange">5 000 FCFA</Text> et reste visible pendant 30 jours.
          </Text>
        </View>

        <InputField label="Titre du poste *" placeholder="Ex: Chef de Chantier" value={formData.poste} onChangeText={(v) => handleChange('poste', v)} />

        <View className="flex flex-col gap-2">
          <Text className="text-sm font-medium text-navy ml-1">Type de contrat</Text>
          <View className="flex-row flex-wrap gap-2">
            {CONTRATS.map((c) => (
              <Chip key={c} label={c} active={formData.contrat === c} onPress={() => handleChange('contrat', c)} />
            ))}
          </View>
        </View>

        <InputField label="Salaire" placeholder="Ex: 150 000 FCFA" value={formData.salaire} onChangeText={(v) => handleChange('salaire', v)} />

        <InputField label="Ville *" placeholder="Ex: Ouagadougou" value={formData.ville} onChangeText={(v) => handleChange('ville', v)} />

        <View className="flex flex-col gap-2">
          <Text className="text-sm font-medium text-navy ml-1">Niveau requis</Text>
          <View className="flex-row flex-wrap gap-2">
            {NIVEAUX.map((n) => (
              <Chip key={n} label={n} active={formData.niveau === n} onPress={() => handleChange('niveau', n)} />
            ))}
          </View>
        </View>

        <View className="flex flex-col gap-1.5">
          <Text className="text-sm font-medium text-navy ml-1">Description du poste *</Text>
          <TextInput
            className="w-full bg-bgLight rounded-2xl px-4 py-3.5 text-textMain"
            placeholder="Décrivez les missions, le profil recherché..."
            placeholderTextColor="#6B7280"
            multiline
            numberOfLines={5}
            style={{ minHeight: 120, textAlignVertical: 'top' }}
            value={formData.description}
            onChangeText={(v) => handleChange('description', v)}
          />
        </View>

        <InputField
          label="Date limite de candidature"
          placeholder="JJ/MM/AAAA"
          value={formData.dateLimite}
          onChangeText={(v) => handleChange('dateLimite', v)}
        />
      </ScrollView>

      <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-4">
        <Button onPress={handlePublish}>Payer 5 000 FCFA et publier</Button>
      </View>

      {showPayment && <PaymentModal amount={5000} onClose={() => setShowPayment(false)} onSuccess={handlePaymentSuccess} />}
    </View>
  );
};
