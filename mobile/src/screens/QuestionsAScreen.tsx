import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { Header } from '../components/Header';
import { ProgressBar } from '../components/ProgressBar';
import { Button } from '../components/Button';
import { InputField } from '../components/InputField';
import { useNav } from '../context/NavContext';

const COMPETENCES = ['Lecture de plan', 'Coffrage', 'Ferraillage', 'Peinture', 'Carrelage'];
const EXPERIENCES = ['Débutant', '1-2 ans', '3-5 ans', '+5 ans'];
const NIVEAUX = ['Aucun', 'CEP', 'BEPC', 'BAC', 'Licence'];
const TYPES_TRAVAIL = ['Temps plein', 'Temps partiel', 'Journalier', 'Chantier', 'Freelance'];
const DISPONIBILITES = ['Immédiate', 'Dans 1 semaine', 'Dans 1 mois', 'À discuter'];
const SALAIRES = ['< 30 000 FCFA', '30 000 - 50 000 FCFA', '50 000 - 100 000 FCFA', '100 000 - 200 000 FCFA', '> 200 000 FCFA'];
const MODES_CONTACT = ['Appel', 'WhatsApp', 'SMS'];
const LANGUES = ['Français', 'Mooré', 'Dioula', 'Fulfuldé', 'Anglais'];

function Chip({ label, active, onPress, className = '' }: { label: string; active: boolean; onPress: () => void; className?: string }) {
  return (
    <Pressable
      onPress={onPress}
      className={`px-4 py-2 rounded-full border ${active ? 'bg-navy border-navy' : 'bg-white border-gray-200'} ${className}`}>
      <Text className={`text-sm font-medium ${active ? 'text-white' : 'text-textMuted'}`}>{label}</Text>
    </Pressable>
  );
}

function OptionButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      className={`py-3 rounded-xl border-2 items-center ${active ? 'border-orange bg-orange/5' : 'border-gray-100 bg-white'}`}>
      <Text className={`font-medium text-sm ${active ? 'text-orange' : 'text-textMuted'}`}>{label}</Text>
    </Pressable>
  );
}

export const QuestionsAScreen: React.FC = () => {
  const { navigate } = useNav();
  const [step, setStep] = useState(1);
  const totalSteps = 6;
  const [data, setData] = useState({
    metier: '',
    competences: [] as string[],
    anneesExperience: '',
    niveauEtudes: '',
    experiences: [{ lieu: '', duree: '' }],
    typesTravail: [] as string[],
    disponibilite: '',
    salaireMinimum: '',
    zoneDeplacement: '',
    modeContact: '',
    langues: [] as string[],
  });

  const handleNext = () => {
    if (step < totalSteps) setStep(step + 1);
    else navigate('CVSympact', { cvData: data, type: 'A' });
  };
  const handlePrev = () => {
    if (step > 1) setStep(step - 1);
  };

  const toggleIn = (list: string[], value: string) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <View className="flex flex-col gap-6">
            <Text className="text-xl font-bold text-navy">Quel est ton métier principal ?</Text>
            <InputField
              label="Métier"
              placeholder="Ex: Maçon, Coiffeuse, Développeur..."
              value={data.metier}
              onChangeText={(v) => setData({ ...data, metier: v })}
            />
            <View className="flex flex-col gap-3">
              <Text className="text-sm font-medium text-navy ml-1">Compétences secondaires</Text>
              <View className="flex-row flex-wrap gap-2">
                {COMPETENCES.map((comp) => (
                  <Chip
                    key={comp}
                    label={comp}
                    active={data.competences.includes(comp)}
                    onPress={() => setData({ ...data, competences: toggleIn(data.competences, comp) })}
                  />
                ))}
              </View>
            </View>
          </View>
        );
      case 2:
        return (
          <View className="flex flex-col gap-6">
            <Text className="text-xl font-bold text-navy">Ton expérience et niveau</Text>
            <View className="flex flex-col gap-3">
              <Text className="text-sm font-medium text-navy ml-1">Années d'expérience</Text>
              <View className="flex-row flex-wrap gap-3">
                {EXPERIENCES.map((exp) => (
                  <View key={exp} style={{ width: '47%' }}>
                    <OptionButton label={exp} active={data.anneesExperience === exp} onPress={() => setData({ ...data, anneesExperience: exp })} />
                  </View>
                ))}
              </View>
            </View>
            <View className="flex flex-col gap-3">
              <Text className="text-sm font-medium text-navy ml-1">Niveau d'études</Text>
              <View className="flex-row flex-wrap gap-2">
                {NIVEAUX.map((niv) => (
                  <Chip key={niv} label={niv} active={data.niveauEtudes === niv} onPress={() => setData({ ...data, niveauEtudes: niv })} />
                ))}
              </View>
            </View>
          </View>
        );
      case 3:
        return (
          <View className="flex flex-col gap-6">
            <Text className="text-xl font-bold text-navy">Tes expériences passées</Text>
            <Text className="text-sm text-textMuted">Où as-tu travaillé et pendant combien de temps ?</Text>

            {data.experiences.map((exp, idx) => (
              <View key={idx} className="bg-white p-4 rounded-2xl border border-gray-100 flex flex-col gap-4">
                <InputField
                  label="Lieu / Entreprise"
                  placeholder="Ex: Chantier ZACA"
                  value={exp.lieu}
                  onChangeText={(v) => {
                    const newExp = [...data.experiences];
                    newExp[idx] = { ...newExp[idx], lieu: v };
                    setData({ ...data, experiences: newExp });
                  }}
                />
                <InputField
                  label="Durée"
                  placeholder="Ex: 2 ans"
                  value={exp.duree}
                  onChangeText={(v) => {
                    const newExp = [...data.experiences];
                    newExp[idx] = { ...newExp[idx], duree: v };
                    setData({ ...data, experiences: newExp });
                  }}
                />
              </View>
            ))}
            <Pressable onPress={() => setData({ ...data, experiences: [...data.experiences, { lieu: '', duree: '' }] })}>
              <Text className="text-orange font-medium text-sm">+ Ajouter une autre expérience</Text>
            </Pressable>
          </View>
        );
      case 4:
        return (
          <View className="flex flex-col gap-6">
            <Text className="text-xl font-bold text-navy">Tes conditions de travail</Text>
            <View className="flex flex-col gap-3">
              <Text className="text-sm font-medium text-navy ml-1">Type de travail voulu</Text>
              <View className="flex-row flex-wrap gap-2">
                {TYPES_TRAVAIL.map((type) => (
                  <Chip
                    key={type}
                    label={type}
                    active={data.typesTravail.includes(type)}
                    onPress={() => setData({ ...data, typesTravail: toggleIn(data.typesTravail, type) })}
                  />
                ))}
              </View>
            </View>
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
      case 5:
        return (
          <View className="flex flex-col gap-6">
            <Text className="text-xl font-bold text-navy">Rémunération et zone</Text>
            <View className="flex flex-col gap-3">
              <Text className="text-sm font-medium text-navy ml-1">Salaire minimum attendu</Text>
              <View className="flex flex-col gap-2">
                {SALAIRES.map((sal) => (
                  <OptionButton key={sal} label={sal} active={data.salaireMinimum === sal} onPress={() => setData({ ...data, salaireMinimum: sal })} />
                ))}
              </View>
            </View>
            <InputField
              label="Zone de déplacement"
              placeholder="Ex: Ouagadougou et environs"
              value={data.zoneDeplacement}
              onChangeText={(v) => setData({ ...data, zoneDeplacement: v })}
            />
          </View>
        );
      case 6:
        return (
          <View className="flex flex-col gap-6">
            <Text className="text-xl font-bold text-navy">Contact et langues</Text>
            <View className="flex flex-col gap-3">
              <Text className="text-sm font-medium text-navy ml-1">Mode de contact préféré</Text>
              <View className="flex-row gap-3">
                {MODES_CONTACT.map((mode) => (
                  <View key={mode} className="flex-1">
                    <OptionButton label={mode} active={data.modeContact === mode} onPress={() => setData({ ...data, modeContact: mode })} />
                  </View>
                ))}
              </View>
            </View>
            <View className="flex flex-col gap-3">
              <Text className="text-sm font-medium text-navy ml-1">Langues parlées</Text>
              <View className="flex-row flex-wrap gap-2">
                {LANGUES.map((lang) => (
                  <Chip
                    key={lang}
                    label={lang}
                    active={data.langues.includes(lang)}
                    onPress={() => setData({ ...data, langues: toggleIn(data.langues, lang) })}
                  />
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
      <Header title="Création du profil" />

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
