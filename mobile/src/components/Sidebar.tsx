import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Home, MessageCircle, Bell, User, LogOut } from 'lucide-react-native';
import { useNav } from '../context/NavContext';
import { useAuth } from '../context/AuthContext';
import { Logo } from './Logo';
import { colors } from '../theme/colors';

/** Desktop-only replacement for BottomNavBar: a persistent left navigation column. */
export const Sidebar: React.FC = () => {
  const { currentScreen, navigate } = useNav();
  const { profileType, logout } = useAuth();

  const getHomeScreen = () => {
    if (profileType === 'candidat') return 'DashboardCandidat';
    if (profileType === 'entreprise') return 'DashboardEntreprise';
    if (profileType === 'formateur') return 'DashboardFormateur';
    return 'Welcome';
  };

  const items = [
    { id: 'home', icon: Home, label: 'Accueil', screen: getHomeScreen() },
    { id: 'messages', icon: MessageCircle, label: 'Messages', screen: 'Messages' },
    { id: 'notifications', icon: Bell, label: 'Notifications', screen: 'Notifications' },
    { id: 'profile', icon: User, label: 'Mon profil', screen: 'MonCompte' },
  ];

  const activeId = currentScreen.startsWith('Dashboard')
    ? 'home'
    : currentScreen === 'Messages'
    ? 'messages'
    : currentScreen === 'Notifications'
    ? 'notifications'
    : currentScreen === 'MonCompte'
    ? 'profile'
    : null;

  const handleLogout = () => {
    logout();
    navigate('Welcome');
  };

  return (
    <View className="hidden md:flex w-60 shrink-0 bg-navy px-4 py-8 flex-col justify-between">
      <View className="flex flex-col gap-10">
        <View className="px-2">
          <Logo size="sm" showText lightText />
        </View>

        <View className="flex flex-col gap-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeId === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => navigate(item.screen)}
                className={`flex-row items-center gap-3 px-3 py-3 rounded-xl ${isActive ? 'bg-white/10' : ''}`}>
                <Icon size={20} color={isActive ? colors.orange : 'rgba(255,255,255,0.7)'} strokeWidth={isActive ? 2.5 : 2} />
                <Text className={`text-sm font-medium ${isActive ? 'text-white' : 'text-white/70'}`}>{item.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Pressable onPress={handleLogout} className="flex-row items-center gap-3 px-3 py-3 rounded-xl">
        <LogOut size={20} color="rgba(255,255,255,0.7)" />
        <Text className="text-sm font-medium text-white/70">Se déconnecter</Text>
      </Pressable>
    </View>
  );
};
