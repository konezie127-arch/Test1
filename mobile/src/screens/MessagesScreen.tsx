import React from 'react';
import { View, Text, ScrollView, Pressable, Image } from 'react-native';
import { Header } from '../components/Header';
import { useData } from '../context/DataContext';

export const MessagesScreen: React.FC = () => {
  const { users } = useData();

  const conversations = [
    { id: '1', user: users.find((u) => u.id === 'u4'), lastMessage: 'Votre profil nous intéresse...', time: '10:30', unread: 2 },
    { id: '2', user: users.find((u) => u.id === 'u2'), lastMessage: "Merci pour l'information !", time: '09:15', unread: 1 },
    { id: '3', user: users.find((u) => u.id === 'u7'), lastMessage: 'Votre candidature a été retenue.', time: 'Hier', unread: 0 },
    { id: '4', user: users.find((u) => u.id === 'u3'), lastMessage: "D'accord, à bientôt !", time: 'Hier', unread: 0 },
  ];

  return (
    <View className="flex-1 bg-bgLight">
      <Header title="Messages" showBack={false} />

      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 96 }}>
        <View className="flex flex-col">
          {conversations.map((conv) => (
            <Pressable key={conv.id} className="flex-row items-center gap-4 p-4 border-b border-gray-100 bg-white">
              <View className="w-12 h-12 rounded-full overflow-hidden bg-gray-100">
                {conv.user?.photo && <Image source={{ uri: conv.user.photo }} className="w-full h-full" />}
              </View>
              <View className="flex-1 min-w-0">
                <View className="flex-row justify-between items-baseline mb-1">
                  <Text className="font-bold text-navy text-sm" numberOfLines={1}>
                    {conv.user?.typeProfile === 'entreprise' ? conv.user?.prenom : `${conv.user?.prenom} ${conv.user?.nom}`}
                  </Text>
                  <Text className={`text-xs ml-2 ${conv.unread > 0 ? 'text-orange font-bold' : 'text-textMuted'}`}>
                    {conv.time}
                  </Text>
                </View>
                <Text className={`text-sm ${conv.unread > 0 ? 'font-medium text-textMain' : 'text-textMuted'}`} numberOfLines={1}>
                  {conv.lastMessage}
                </Text>
              </View>
              {conv.unread > 0 && (
                <View className="w-5 h-5 rounded-full bg-orange items-center justify-center">
                  <Text className="text-[10px] font-bold text-white">{conv.unread}</Text>
                </View>
              )}
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};
