import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Home, MessageCircle, Bell, User } from 'lucide-react-native';
import { useNav } from '../context/NavContext';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';

export const BottomNavBar: React.FC = () => {
  const { currentScreen, navigate } = useNav();
  const { profileType } = useAuth();

  const getHomeScreen = () => {
    if (profileType === 'candidat') return 'DashboardCandidat';
    if (profileType === 'entreprise') return 'DashboardEntreprise';
    if (profileType === 'formateur') return 'DashboardFormateur';
    return 'Welcome';
  };

  const tabs = [
    { id: 'home', icon: Home, label: 'Accueil', screen: getHomeScreen() },
    { id: 'messages', icon: MessageCircle, label: 'Messages', screen: 'Messages' },
    { id: 'notifications', icon: Bell, label: 'Notifs', screen: 'Notifications' },
    { id: 'profile', icon: User, label: 'Profil', screen: 'MonCompte' },
  ];

  const activeTabId = currentScreen.startsWith('Dashboard')
    ? 'home'
    : currentScreen === 'Messages'
    ? 'messages'
    : currentScreen === 'Notifications'
    ? 'notifications'
    : currentScreen === 'MonCompte'
    ? 'profile'
    : null;

  return (
    <View className="md:hidden absolute bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-3 flex-row justify-between items-center">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTabId === tab.id;
        return (
          <Pressable key={tab.id} onPress={() => navigate(tab.screen)} className="items-center gap-1 w-16">
            <View className={`p-1.5 rounded-xl ${isActive ? 'bg-orange/10' : 'bg-transparent'}`}>
              <Icon size={24} color={isActive ? colors.orange : colors.textMuted} strokeWidth={isActive ? 2.5 : 2} />
            </View>
            <Text className={`text-[10px] font-medium ${isActive ? 'text-orange' : 'text-textMuted'}`}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};
