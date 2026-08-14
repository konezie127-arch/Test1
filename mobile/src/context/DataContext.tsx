import React, { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { mockUsers } from '../data/mockUsers';
import { mockCandidats } from '../data/mockCandidats';
import { mockEntreprises } from '../data/mockEntreprises';
import { mockOffres } from '../data/mockOffres';
import { mockFormations } from '../data/mockFormations';
import { mockCandidatures } from '../data/mockCandidatures';
import { mockMessages } from '../data/mockMessages';
import { mockNotifications } from '../data/mockNotifications';
import { calculateMatchScore } from '../utils/matching';
import { offerApi, trainingApi, notificationApi, applicationApi } from '../api';
import { adaptOffer, adaptTraining, adaptNotification, adaptApplication } from '../api/adapters';
import { useAuth } from './AuthContext';

interface DataContextType {
  users: typeof mockUsers;
  candidats: typeof mockCandidats;
  entreprises: typeof mockEntreprises;
  offres: any[];
  formations: any[];
  candidatures: any[];
  messages: typeof mockMessages;
  notifications: any[];
  loadingOffres: boolean;
  loadingFormations: boolean;
  getOffresWithScore: (candidatId: string) => any[];
  getOffreById: (id: string) => any;
  getEntrepriseById: (id: string) => any;
  getCandidatByUserId: (userId: string) => any;
  addCandidature: (offreId: string, candidatId: string) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  refreshOffres: () => Promise<void>;
  refreshFormations: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider = ({ children }: { children: ReactNode }) => {
  const { currentUser, profileType, isLiveBackend } = useAuth();

  const [offres, setOffres] = useState<any[]>(mockOffres);
  const [formations, setFormations] = useState<any[]>(mockFormations);
  const [candidatures, setCandidatures] = useState<any[]>(mockCandidatures);
  const [notifications, setNotifications] = useState<any[]>(mockNotifications);
  const [loadingOffres, setLoadingOffres] = useState(false);
  const [loadingFormations, setLoadingFormations] = useState(false);

  const refreshOffres = async () => {
    setLoadingOffres(true);
    try {
      const data = await offerApi.listActive();
      setOffres(data.map(adaptOffer));
    } catch {
      // Backend not reachable: keep demo data.
      setOffres(mockOffres);
    } finally {
      setLoadingOffres(false);
    }
  };

  const refreshFormations = async () => {
    setLoadingFormations(true);
    try {
      const data = await trainingApi.listPublished();
      setFormations(data.map(adaptTraining));
    } catch {
      setFormations(mockFormations);
    } finally {
      setLoadingFormations(false);
    }
  };

  // Public catalogs: always try to load live data once at startup.
  useEffect(() => {
    refreshOffres();
    refreshFormations();
  }, []);

  // Data that requires an authenticated session.
  useEffect(() => {
    if (!currentUser || !isLiveBackend) return;
    notificationApi
      .listMine()
      .then((data) => setNotifications(data.map(adaptNotification)))
      .catch(() => {});

    if (profileType === 'candidat') {
      applicationApi
        .listMine()
        .then((data) => setCandidatures(data.map(adaptApplication)))
        .catch(() => {});
    } else if (profileType === 'entreprise') {
      applicationApi
        .listReceived()
        .then((data) => setCandidatures(data.map(adaptApplication)))
        .catch(() => {});
    }
  }, [currentUser, isLiveBackend, profileType]);

  const getCandidatByUserId = (userId: string) => {
    return mockCandidats.find((c) => c.userId === userId);
  };

  const getOffresWithScore = (candidatId: string) => {
    const candidat = mockCandidats.find((c) => c.id === candidatId);
    return offres
      .map((offre) => ({
        ...offre,
        scoreCompatibilite: candidat ? calculateMatchScore(candidat, offre) : offre.scoreCompatibilite ?? 50,
        entreprise: mockEntreprises.find((e) => e.id === offre.entrepriseId),
      }))
      .sort((a, b) => b.scoreCompatibilite - a.scoreCompatibilite);
  };

  const getOffreById = (id: string) => {
    const offre = offres.find((o) => o.id === id);
    if (!offre) return null;
    return { ...offre, entreprise: mockEntreprises.find((e) => e.id === offre.entrepriseId) };
  };

  const getEntrepriseById = (id: string) => {
    return mockEntreprises.find((e) => e.id === id);
  };

  const addCandidature = async (offreId: string, candidatId: string) => {
    if (isLiveBackend) {
      try {
        const created = await offerApi.apply(offreId);
        setCandidatures((prev) => [...prev, adaptApplication(created)]);
        return;
      } catch {
        // fall through to local/demo behaviour below
      }
    }
    const newCandidature = {
      id: `cand${Date.now()}`,
      candidatId,
      offreId,
      dateCandidature: new Date().toISOString().split('T')[0],
      statut: 'envoyée',
    };
    setCandidatures((prev) => [...prev, newCandidature]);
  };

  const markNotificationRead = async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, lu: true } : n)));
    if (isLiveBackend) {
      try {
        await notificationApi.markAsRead(id);
      } catch {
        // best effort
      }
    }
  };

  return (
    <DataContext.Provider
      value={{
        users: mockUsers,
        candidats: mockCandidats,
        entreprises: mockEntreprises,
        offres,
        formations,
        candidatures,
        messages: mockMessages,
        notifications,
        loadingOffres,
        loadingFormations,
        getOffresWithScore,
        getOffreById,
        getEntrepriseById,
        getCandidatByUserId,
        addCandidature,
        markNotificationRead,
        refreshOffres,
        refreshFormations,
      }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
