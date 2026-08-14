import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { useNav } from '../context/NavContext';
import { useAuth } from '../context/AuthContext';
import { User, Building2, GraduationCap, CheckCircle2 } from 'lucide-react-native';
import { colors } from '../theme/colors';

const PROFILES = [
  {
    id: 'candidat',
    title: 'Je cherche du travail',
    desc: 'Trouvez des opportunités qui vous correspondent',
    icon: User,
    bg: 'bg-blue-50',
    color: colors.navy,
    border: 'border-navy',
  },
  {
    id: 'entreprise',
    title: 'Je recrute',
    desc: 'Trouvez les meilleurs talents pour votre entreprise',
    icon: Building2,
    bg: 'bg-orange/10',
    color: colors.orange,
    border: 'border-orange',
  },
  {
    id: 'formateur',
    title: 'Je propose une formation',
    desc: 'Partagez vos compétences et formez des apprenants',
    icon: GraduationCap,
    bg: 'bg-green-50',
    color: colors.success,
    border: 'border-success',
  },
];

export const ChoixProfilScreen: React.FC = () => {
  const { params, navigate } = useNav();
  const { register } = useAuth();
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFinish = async () => {
    if (!selected) return;
    setLoading(true);
    const userData = { ...params?.userData, typeProfile: selected };
    const result = await register(userData);
    setLoading(false);

    if (result.needsOtp) {
      navigate('OTP', { phone: userData.telephone, mode: 'register' });
      return;
    }

    if (selected === 'candidat') {
      navigate('ChoixSituation');
    } else if (selected === 'entreprise') {
      navigate('DashboardEntreprise');
    } else {
      navigate('DashboardFormateur');
    }
  };

  return (
    <View className="flex-1 bg-white">
      <Header title="Complétez votre profil" />

      <View className="flex-1 px-6 py-6 flex flex-col">
        <Text className="text-xl font-bold text-navy mb-6">Choisissez votre profil</Text>

        <View className="flex flex-col gap-4 flex-1">
          {PROFILES.map((p) => {
            const Icon = p.icon;
            const isSelected = selected === p.id;
            return (
              <Pressable
                key={p.id}
                onPress={() => setSelected(p.id)}
                className={`relative p-4 rounded-2xl border-2 flex-row items-center gap-4 ${isSelected ? `${p.border} bg-gray-50` : 'border-gray-100 bg-white'}`}>
                <View className={`w-12 h-12 rounded-full items-center justify-center ${p.bg}`}>
                  <Icon size={24} color={p.color} />
                </View>
                <View className="flex-1">
                  <Text className="font-bold text-navy mb-1">{p.title}</Text>
                  <Text className="text-xs text-textMuted leading-snug">{p.desc}</Text>
                </View>
                {isSelected && (
                  <View className="absolute top-4 right-4">
                    <CheckCircle2 size={24} color={colors.navy} fill={colors.navy} />
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>

        <Button onPress={handleFinish} disabled={!selected} isLoading={loading} className="mt-6 mb-4">
          Continuer
        </Button>
      </View>
    </View>
  );
};
