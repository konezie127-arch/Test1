import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Header } from '../components/Header';
import { useNav } from '../context/NavContext';
import { Briefcase, BookOpen, GraduationCap } from 'lucide-react-native';
import { colors } from '../theme/colors';

const OPTIONS = [
  {
    id: 'A',
    title: "J'ai des compétences",
    desc: 'Je cherche un emploi dans mon domaine',
    icon: Briefcase,
    route: 'QuestionsA',
    bg: 'bg-blue-50',
    color: colors.navy,
  },
  {
    id: 'B',
    title: 'Je veux apprendre',
    desc: 'Je cherche un stage ou un apprentissage',
    icon: BookOpen,
    route: 'QuestionsB',
    bg: 'bg-orange/10',
    color: colors.orange,
  },
  {
    id: 'C',
    title: 'Je cherche une formation',
    desc: 'Je veux acquérir de nouvelles compétences',
    icon: GraduationCap,
    route: 'QuestionsC',
    bg: 'bg-green-50',
    color: colors.success,
  },
];

export const ChoixSituationScreen: React.FC = () => {
  const { navigate } = useNav();
  return (
    <View className="flex-1 bg-bgLight">
      <Header title="Votre situation" />

      <View className="flex-1 px-6 py-8 flex flex-col">
        <Text className="text-2xl font-bold text-navy mb-2">Que cherchez-vous ?</Text>
        <Text className="text-textMuted text-sm mb-8">
          Choisissez l'option qui correspond le mieux à votre situation actuelle.
        </Text>

        <View className="flex flex-col gap-4">
          {OPTIONS.map((opt) => {
            const Icon = opt.icon;
            return (
              <Pressable
                key={opt.id}
                onPress={() => navigate(opt.route)}
                className="bg-white p-5 rounded-2xl shadow-card flex-row items-center gap-4">
                <View className={`w-14 h-14 rounded-full items-center justify-center ${opt.bg}`}>
                  <Icon size={28} color={opt.color} />
                </View>
                <View className="flex-1">
                  <Text className="font-bold text-navy text-lg mb-1">{opt.title}</Text>
                  <Text className="text-sm text-textMuted">{opt.desc}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
};
