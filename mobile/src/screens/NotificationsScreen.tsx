import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { Header } from '../components/Header';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { MessageSquare, Briefcase, GraduationCap, Calendar, Bell } from 'lucide-react-native';
import { colors } from '../theme/colors';

const ICONS: Record<string, any> = {
  message: { Icon: MessageSquare, color: '#3b82f6', bg: 'bg-blue-50' },
  candidature: { Icon: Briefcase, color: colors.orange, bg: 'bg-orange/10' },
  formation: { Icon: GraduationCap, color: colors.success, bg: 'bg-green-50' },
  entretien: { Icon: Calendar, color: '#a855f7', bg: 'bg-purple-50' },
  default: { Icon: Bell, color: colors.navy, bg: 'bg-gray-100' },
};

const TITLES: Record<string, string> = {
  message: 'Nouveau message',
  candidature: 'Candidature vue',
  formation: 'Nouvelle formation',
  entretien: 'Entretien planifié',
};

export const NotificationsScreen: React.FC = () => {
  const { notifications, markNotificationRead } = useData();
  const { currentUser } = useAuth();
  const myNotifs = notifications.filter((n) => n.userId === currentUser?.id);

  return (
    <View className="flex-1 bg-bgLight">
      <Header title="Notifications" showBack={false} />

      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 96 }}>
        {myNotifs.length === 0 ? (
          <View className="items-center justify-center py-20 px-6">
            <View className="w-16 h-16 bg-gray-100 rounded-full items-center justify-center mb-4">
              <Bell size={32} color="#9ca3af" />
            </View>
            <Text className="text-navy font-medium">Aucune notification</Text>
            <Text className="text-sm text-textMuted mt-1">Vous êtes à jour !</Text>
          </View>
        ) : (
          <View className="flex flex-col">
            {myNotifs.map((notif) => {
              const { Icon, color, bg } = ICONS[notif.type] || ICONS.default;
              return (
                <Pressable
                  key={notif.id}
                  onPress={() => markNotificationRead(notif.id)}
                  className={`flex-row gap-4 p-4 border-b border-gray-100 ${!notif.lu ? 'bg-blue-50/50' : 'bg-white'}`}>
                  <View className={`w-12 h-12 rounded-full items-center justify-center ${bg}`}>
                    <Icon size={20} color={color} />
                  </View>
                  <View className="flex-1">
                    <View className="flex-row justify-between items-start mb-1">
                      <Text className={`text-sm ${!notif.lu ? 'font-bold text-navy' : 'font-medium text-navy'}`}>
                        {TITLES[notif.type] || 'Notification'}
                      </Text>
                      <Text className="text-[10px] text-textMuted ml-2">{notif.dateHeure}</Text>
                    </View>
                    <Text className={`text-sm ${!notif.lu ? 'text-textMain' : 'text-textMuted'}`}>
                      {notif.contenu}
                    </Text>
                  </View>
                  {!notif.lu && <View className="w-2 h-2 rounded-full bg-orange mt-2" />}
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
};
