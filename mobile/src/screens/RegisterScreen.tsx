import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, Alert } from 'react-native';
import { Header } from '../components/Header';
import { InputField } from '../components/InputField';
import { Button } from '../components/Button';
import { useNav } from '../context/NavContext';

const VILLES = ['Ouagadougou', 'Bobo-Dioulasso', 'Koudougou', 'Ouahigouya'];

export const RegisterScreen: React.FC = () => {
  const { params, navigate } = useNav();
  const [formData, setFormData] = useState({
    prenom: '',
    nom: '',
    telephone: params?.phone || '',
    ville: '',
    email: '',
    password: '',
  });

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleContinue = () => {
    if (!formData.prenom || !formData.nom || !formData.telephone || !formData.password) {
      Alert.alert('Champs requis', 'Veuillez remplir les champs obligatoires');
      return;
    }
    navigate('ChoixProfil', { userData: formData });
  };

  return (
    <View className="flex-1 bg-white">
      <Header title="Créer un compte" />

      <ScrollView className="flex-1 px-6 py-6" contentContainerStyle={{ gap: 20 }}>
        <Text className="text-xl font-bold text-navy mb-2">Informations personnelles</Text>

        <InputField label="Prénom *" placeholder="Ex: Jean" value={formData.prenom} onChangeText={(v) => handleChange('prenom', v)} />

        <InputField label="Nom *" placeholder="Ex: Ouédraogo" value={formData.nom} onChangeText={(v) => handleChange('nom', v)} />

        <InputField
          label="Numéro de téléphone *"
          placeholder="70 XX XX XX"
          keyboardType="phone-pad"
          value={formData.telephone}
          onChangeText={(v) => handleChange('telephone', v)}
        />

        <View className="flex flex-col gap-2">
          <InputField label="Ville *" placeholder="Saisissez votre ville" value={formData.ville} onChangeText={(v) => handleChange('ville', v)} />
          <View className="flex-row flex-wrap gap-2 mt-1">
            {VILLES.map((v) => (
              <Pressable
                key={v}
                onPress={() => handleChange('ville', v)}
                className={`px-3 py-1.5 rounded-full border ${formData.ville === v ? 'bg-navy border-navy' : 'bg-white border-gray-200'}`}>
                <Text className={`text-xs font-medium ${formData.ville === v ? 'text-white' : 'text-textMuted'}`}>{v}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View className="flex flex-col gap-1">
          <InputField
            label="Email (Optionnel)"
            placeholder="Ex: jean@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
            value={formData.email}
            onChangeText={(v) => handleChange('email', v)}
          />
          <Text className="text-[10px] text-textMuted ml-1">Recommandé pour sécuriser ton compte</Text>
        </View>

        <InputField
          label="Mot de passe *"
          placeholder="••••••••"
          secureTextEntry
          value={formData.password}
          onChangeText={(v) => handleChange('password', v)}
        />

        <View className="mt-6 mb-4">
          <Button onPress={handleContinue}>Continuer</Button>
        </View>
      </ScrollView>
    </View>
  );
};
