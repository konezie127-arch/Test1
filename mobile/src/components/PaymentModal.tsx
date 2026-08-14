import React, { useState } from 'react';
import { View, Text, Pressable, Modal, ActivityIndicator, ScrollView } from 'react-native';
import { Button } from './Button';
import { CheckCircle2, XCircle, X } from 'lucide-react-native';
import { colors } from '../theme/colors';

interface PaymentModalProps {
  amount: number;
  onClose: () => void;
  onSuccess: () => void;
}

const METHODS = [
  { id: 'orange', label: 'Orange Money', badge: 'OM', badgeBg: 'bg-black', badgeColor: colors.orange, activeBorder: 'border-orange bg-orange/5', dotColor: colors.orange },
  { id: 'moov', label: 'Moov Money', badge: 'Moov', badgeBg: 'bg-blue-600', badgeColor: '#fff', activeBorder: 'border-blue-600 bg-blue-50', dotColor: '#2563eb' },
  { id: 'wave', label: 'Wave', badge: 'Wave', badgeBg: 'bg-cyan-400', badgeColor: '#fff', activeBorder: 'border-cyan-400 bg-cyan-50', dotColor: '#06b6d4' },
];

export const PaymentModal: React.FC<PaymentModalProps> = ({ amount, onClose, onSuccess }) => {
  const [step, setStep] = useState<'select' | 'loading' | 'success' | 'error'>('select');
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);

  const handlePay = () => {
    if (!selectedMethod) return;
    setStep('loading');
    setTimeout(() => {
      if (Math.random() > 0.2) {
        setStep('success');
        setTimeout(() => onSuccess(), 2000);
      } else {
        setStep('error');
      }
    }, 2000);
  };

  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/50">
        <View className="bg-white w-full max-h-[90%] rounded-t-3xl flex flex-col">
          <View className="flex-row justify-between items-center p-6 border-b border-gray-100">
            <Text className="text-lg font-bold text-navy">Paiement</Text>
            <Pressable onPress={onClose} className="p-2 -mr-2">
              <X size={24} color="#9ca3af" />
            </Pressable>
          </View>

          <ScrollView className="p-6">
            {step === 'select' && (
              <View className="flex flex-col gap-6">
                <View className="items-center">
                  <Text className="text-sm text-textMuted mb-1">Montant à payer</Text>
                  <Text className="text-3xl font-bold text-navy">{amount.toLocaleString('fr-FR')} FCFA</Text>
                </View>

                <View className="flex flex-col gap-3">
                  <Text className="text-sm font-medium text-navy">Choisissez un moyen de paiement</Text>

                  {METHODS.map((m) => {
                    const active = selectedMethod === m.id;
                    return (
                      <Pressable
                        key={m.id}
                        onPress={() => setSelectedMethod(m.id)}
                        className={`p-4 rounded-2xl border-2 flex-row items-center gap-4 ${active ? m.activeBorder : 'border-gray-100'}`}>
                        <View className={`w-12 h-12 ${m.badgeBg} rounded-xl items-center justify-center`}>
                          <Text style={{ color: m.badgeColor }} className="font-bold">
                            {m.badge}
                          </Text>
                        </View>
                        <View className="flex-1">
                          <Text className="font-bold text-navy">{m.label}</Text>
                          <Text className="text-xs text-textMuted">Paiement sécurisé</Text>
                        </View>
                        {active && <CheckCircle2 size={24} color={m.dotColor} />}
                      </Pressable>
                    );
                  })}
                </View>

                <Button onPress={handlePay} disabled={!selectedMethod} className="mt-4">
                  Payer {amount.toLocaleString('fr-FR')} FCFA
                </Button>
              </View>
            )}

            {step === 'loading' && (
              <View className="items-center justify-center py-12 gap-6">
                <ActivityIndicator size="large" color={colors.orange} />
                <View className="items-center">
                  <Text className="font-bold text-navy text-lg">Traitement en cours...</Text>
                  <Text className="text-sm text-textMuted mt-2 text-center">
                    Veuillez valider le paiement sur votre téléphone.
                  </Text>
                </View>
              </View>
            )}

            {step === 'success' && (
              <View className="items-center justify-center py-12 gap-6">
                <View className="w-20 h-20 bg-success/10 rounded-full items-center justify-center">
                  <CheckCircle2 size={40} color={colors.success} />
                </View>
                <View className="items-center">
                  <Text className="font-bold text-navy text-xl mb-2">Paiement réussi !</Text>
                  <Text className="text-sm text-textMuted text-center">
                    Votre transaction a été effectuée avec succès.
                  </Text>
                </View>
              </View>
            )}

            {step === 'error' && (
              <View className="items-center justify-center py-12 gap-6">
                <View className="w-20 h-20 bg-danger/10 rounded-full items-center justify-center">
                  <XCircle size={40} color={colors.danger} />
                </View>
                <View className="items-center">
                  <Text className="font-bold text-navy text-xl mb-2">Échec du paiement</Text>
                  <Text className="text-sm text-textMuted mb-6 text-center">
                    Le paiement a été refusé ou annulé. Veuillez réessayer.
                  </Text>
                  <Button onPress={() => setStep('select')}>Réessayer</Button>
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};
