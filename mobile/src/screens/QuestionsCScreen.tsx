import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { Header } from '../components/Header';
import { ProgressBar } from '../components/ProgressBar';
import { Button } from '../components/Button';
import { InputField } from '../components/InputField';
import { useNav } from '../context/NavContext';

const TYPES_FORMATION = ['En présentiel', 'En ligne', 'Hybride'];
const DUREES = ['< 1 mois', '1-3 mois', '3-6 mois', '> 6 mois'];

function OptionButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} className={`p-4 rounded-xl border-2 ${active ? 'border-orange bg-orange/5' : 'border-gray-100 bg-white'}`}>
      <Text className={`font-medium ${active ? 'text-orange' : 'text-textMuted'}`}>{label}</Text>
    </Pressable>
  );
}

export const QuestionsCScreen: React.FC = () => {
  const { navigate } = useNav();
  const [step, setStep] = useState(1);
  const totalSteps = 3;
  const [data, setData] = useState({ domaine: '', typeFormation: '', duree: '' });

  const handleNext = () => {
    if (step < totalSteps) setStep(step + 1);
    else navigate('CatalogueFormations');
  };
  const handlePrev = () => {
    if (step > 1) setStep(step - 1);
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <View className="flex flex-col gap-6">
            <Text className="text-xl font-bold text-navy">Quel domaine souhaitez-vous étudier ?</Text>
            <InputField
              label="Domaine souhaité"
              placeholder="Ex: Informatique, Menuiserie..."
              value={data.domaine}
              onChangeText={(v) => setData({ ...data, domaine: v })}
            />
          </View>
        );
      case 2:
        return (
          <View className="flex flex-col gap-6">
            <Text className="text-xl font-bold text-navy">Quel type de formation ?</Text>
            <View className="flex flex-col gap-3">
              {TYPES_FORMATION.map((type) => (
                <OptionButton key={type} label={type} active={data.typeFormation === type} onPress={() => setData({ ...data, typeFormation: type })} />
              ))}
            </View>
          </View>
        );
      case 3:
        return (
          <View className="flex flex-col gap-6">
            <Text className="text-xl font-bold text-navy">Durée acceptable</Text>
            <View className="flex-row flex-wrap gap-3">
              {DUREES.map((duree) => (
                <View key={duree} style={{ width: '47%' }}>
                  <OptionButton label={duree} active={data.duree === duree} onPress={() => setData({ ...data, duree })} />
                </View>
              ))}
            </View>
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <View className="flex-1 bg-bgLight">
      <Header title="Recherche de formation" />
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
          <Button onPress={handleNext}>{step === totalSteps ? 'Voir le catalogue' : 'Suivant'}</Button>
        </View>
      </View>
    </View>
  );
};
