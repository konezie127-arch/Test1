import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { Header } from '../components/Header';
import { ProgressBar } from '../components/ProgressBar';
import { Button } from '../components/Button';
import { InputField } from '../components/InputField';
import { useNav } from '../context/NavContext';

const METIERS = [
  'Maçonnerie', 'Couture', 'Coiffure', 'Mécanique', 'Électricité', 'Plomberie',
  'Cuisine', 'Vente', 'Agriculture', 'Élevage', 'Menuiserie', 'Soudure', 'Informatique', 'Autre',
];
const NIVEAUX = ["Je n'y connais rien", "J'ai quelques bases", "J'ai déjà pratiqué un peu"];
const DISPONIBILITES = ['Immédiate', 'Dans 1 semaine', 'Dans 1 mois'];
const SALAIRES = ['Non rémunéré (transport/repas non inclus)', 'Argent de poche (Transport/Repas)', 'Minimum 30 000 FCFA'];

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} className={`px-4 py-2 rounded-full border ${active ? 'bg-orange border-orange' : 'bg-white border-gray-200'}`}>
      <Text className={`text-sm font-medium ${active ? 'text-white' : 'text-textMuted'}`}>{label}</Text>
    </Pressable>
  );
}

function OptionButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} className={`p-4 rounded-xl border-2 ${active ? 'border-orange bg-orange/5' : 'border-gray-100 bg-white'}`}>
      <Text className={`font-medium ${active ? 'text-orange' : 'text-textMuted'}`}>{label}</Text>
    </Pressable>
  );
}

export const QuestionsBScreen: React.FC = () => {
  const { navigate } = useNav();
  const [step, setStep] = useState(1);
  const totalSteps = 4;
  const [data, setData] = useState({
    domaine: '',
    autreDomaine: '',
    niveauActuel: '',
    zoneDeplacement: '',
    disponibilite: '',
    salaireMinimum: '',
  });

  const handleNext = () => {
    if (step < totalSteps) setStep(step + 1);
    else navigate('CVSympact', { cvData: data, type: 'B' });
  };
  const handlePrev = () => {
    if (step > 1) setStep(step - 1);
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <View className="flex flex-col gap-6">
            <Text className="text-xl font-bold text-navy">Quel domaine t'intéresse ?</Text>
            <View className="flex-row flex-wrap gap-2">
              {METIERS.map((m) => (
                <Chip key={m} label={m} active={data.domaine === m} onPress={() => setData({ ...data, domaine: m })} />
              ))}
            </View>
            {data.domaine === 'Autre' && (
              <InputField
                label="Précise le domaine"
                placeholder="Saisis le domaine"
                value={data.autreDomaine}
                onChangeText={(v) => setData({ ...data, autreDomaine: v })}
              />
            )}
          </View>
        );
      case 2:
        return (
          <View className="flex flex-col gap-6">
            <Text className="text-xl font-bold text-navy">Quel est ton niveau actuel ?</Text>
            <View className="flex flex-col gap-3">
              {NIVEAUX.map((niv) => (
                <OptionButton key={niv} label={niv} active={data.niveauActuel === niv} onPress={() => setData({ ...data, niveauActuel: niv })} />
              ))}
            </View>
          </View>
        );
      case 3:
        return (
          <View className="flex flex-col gap-6">
            <Text className="text-xl font-bold text-navy">Où et quand ?</Text>
            <InputField
              label="Zone de déplacement"
              placeholder="Ex: Bobo-Dioulasso"
              value={data.zoneDeplacement}
              onChangeText={(v) => setData({ ...data, zoneDeplacement: v })}
            />
            <View className="flex flex-col gap-3">
              <Text className="text-sm font-medium text-navy ml-1">Disponibilité</Text>
              <View className="flex-row flex-wrap gap-3">
                {DISPONIBILITES.map((disp) => (
                  <View key={disp} style={{ width: '47%' }}>
                    <OptionButton label={disp} active={data.disponibilite === disp} onPress={() => setData({ ...data, disponibilite: disp })} />
                  </View>
                ))}
              </View>
            </View>
          </View>
        );
      case 4:
        return (
          <View className="flex flex-col gap-6">
            <Text className="text-xl font-bold text-navy">Conditions d'apprentissage</Text>
            <View className="flex flex-col gap-3">
              <Text className="text-sm font-medium text-navy ml-1">Salaire minimum accepté pendant l'apprentissage</Text>
              <View className="flex flex-col gap-2">
                {SALAIRES.map((sal) => (
                  <OptionButton key={sal} label={sal} active={data.salaireMinimum === sal} onPress={() => setData({ ...data, salaireMinimum: sal })} />
                ))}
              </View>
            </View>
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <View className="flex-1 bg-bgLight">
      <Header title="Profil Apprenti" />
      <View className="px-6 py-4 bg-white border-b border-gray-100">
        <ProgressBar currentStep={step} totalSteps={totalSteps} label="Progression" />
      </View>
      <ScrollView className="flex-1 px-6 py-8">{renderStep()}</ScrollView>
      <View className="bg-white p-6 border-t border-gray-100 flex-row gap-4">
        {step > 1 && (
          <View className="flex-1">
            <Button variant="secondary" onPress={handlePrev}>
              Précédent
            </Button>
          </View>
        )}
        <View style={{ flex: 2 }}>
          <Button onPress={handleNext}>{step === totalSteps ? 'Terminer' : 'Suivant'}</Button>
        </View>
      </View>
    </View>
  );
};
