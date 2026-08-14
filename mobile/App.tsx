import './global.css';
import React from 'react';
import { View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { NavProvider, useNav } from './src/context/NavContext';
import { DataProvider } from './src/context/DataContext';
import { BottomNavBar } from './src/components/BottomNavBar';
import { Sidebar } from './src/components/Sidebar';

import { SplashScreen } from './src/screens/SplashScreen';
import { WelcomeScreen } from './src/screens/WelcomeScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { OTPScreen } from './src/screens/OTPScreen';
import { RegisterScreen } from './src/screens/RegisterScreen';
import { ChoixProfilScreen } from './src/screens/ChoixProfilScreen';
import { ChoixSituationScreen } from './src/screens/ChoixSituationScreen';
import { QuestionsAScreen } from './src/screens/QuestionsAScreen';
import { QuestionsBScreen } from './src/screens/QuestionsBScreen';
import { QuestionsCScreen } from './src/screens/QuestionsCScreen';
import { CVSympactScreen } from './src/screens/CVSympactScreen';
import { DashboardCandidatScreen } from './src/screens/DashboardCandidatScreen';
import { ListeOffresScreen } from './src/screens/ListeOffresScreen';
import { DetailOffreScreen } from './src/screens/DetailOffreScreen';
import { MesCandidaturesScreen } from './src/screens/MesCandidaturesScreen';
import { DashboardEntrepriseScreen } from './src/screens/DashboardEntrepriseScreen';
import { PublierOffreScreen } from './src/screens/PublierOffreScreen';
import { DashboardFormateurScreen } from './src/screens/DashboardFormateurScreen';
import { CatalogueFormationsScreen } from './src/screens/CatalogueFormationsScreen';
import { FicheFormationScreen } from './src/screens/FicheFormationScreen';
import { RapportDataScreen } from './src/screens/RapportDataScreen';
import { NotificationsScreen } from './src/screens/NotificationsScreen';
import { MonCompteScreen } from './src/screens/MonCompteScreen';
import { MessagesScreen } from './src/screens/MessagesScreen';

const HIDE_NAV_SCREENS = [
  'Splash',
  'Welcome',
  'Login',
  'OTP',
  'Register',
  'ChoixProfil',
  'ChoixSituation',
  'QuestionsA',
  'QuestionsB',
  'QuestionsC',
  'CVSympact',
  'PublierOffre',
  'FicheFormation',
  'RapportData',
];

const AppContent = () => {
  const { currentScreen } = useNav();
  const { currentUser } = useAuth();

  const showNav = !!currentUser && !HIDE_NAV_SCREENS.some((s) => currentScreen.startsWith(s));

  const renderScreen = () => {
    switch (currentScreen) {
      case 'Splash':
        return <SplashScreen />;
      case 'Welcome':
        return <WelcomeScreen />;
      case 'Login':
        return <LoginScreen />;
      case 'OTP':
        return <OTPScreen />;
      case 'Register':
        return <RegisterScreen />;
      case 'ChoixProfil':
        return <ChoixProfilScreen />;
      case 'ChoixSituation':
        return <ChoixSituationScreen />;
      case 'QuestionsA':
        return <QuestionsAScreen />;
      case 'QuestionsB':
        return <QuestionsBScreen />;
      case 'QuestionsC':
        return <QuestionsCScreen />;
      case 'CVSympact':
        return <CVSympactScreen />;
      case 'DashboardCandidat':
        return <DashboardCandidatScreen />;
      case 'ListeOffres':
        return <ListeOffresScreen />;
      case 'DetailOffre':
        return <DetailOffreScreen />;
      case 'MesCandidatures':
        return <MesCandidaturesScreen />;
      case 'DashboardEntreprise':
        return <DashboardEntrepriseScreen />;
      case 'PublierOffre':
        return <PublierOffreScreen />;
      case 'DashboardFormateur':
        return <DashboardFormateurScreen />;
      case 'CatalogueFormations':
        return <CatalogueFormationsScreen />;
      case 'FicheFormation':
        return <FicheFormationScreen />;
      case 'RapportData':
        return <RapportDataScreen />;
      case 'Notifications':
        return <NotificationsScreen />;
      case 'MonCompte':
        return <MonCompteScreen />;
      case 'Messages':
        return <MessagesScreen />;
      default:
        return <WelcomeScreen />;
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-bgLight md:bg-slate-200" edges={['top', 'left', 'right']}>
      <View className="flex-1 md:flex-row md:justify-center">
        {showNav && <Sidebar />}
        <View className="flex-1 md:flex-none md:w-full md:max-w-[640px] md:my-6 md:rounded-3xl md:shadow-xl md:overflow-hidden">
          {renderScreen()}
        </View>
      </View>
      {showNav && <BottomNavBar />}
    </SafeAreaView>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AuthProvider>
        <NavProvider>
          <DataProvider>
            <AppContent />
          </DataProvider>
        </NavProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
