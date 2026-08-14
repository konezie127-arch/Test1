import React, { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { mockUsers } from '../data/mockUsers';
import { authApi, userApi, setAuthToken, getAuthToken } from '../api';
import { adaptUser } from '../api/adapters';

type ProfileType = 'candidat' | 'entreprise' | 'formateur' | null;

interface AuthContextType {
  currentUser: any | null;
  profileType: ProfileType;
  authReady: boolean;
  /** true once a request has been made against the *real* backend successfully at least once */
  isLiveBackend: boolean;
  login: (telephone: string, motDePasse: string) => Promise<{ ok: boolean; profileType?: ProfileType; message?: string }>;
  requestLoginOtp: (telephone: string) => Promise<{ ok: boolean; message?: string }>;
  verifyLoginOtp: (telephone: string, code: string) => Promise<{ ok: boolean; profileType?: ProfileType; message?: string }>;
  logout: () => void;
  register: (userData: any) => Promise<{ ok: boolean; needsOtp: boolean; message?: string }>;
  verifyRegistrationOtp: (telephone: string, code: string) => Promise<{ ok: boolean; profileType?: ProfileType; message?: string }>;
  setProfileType: (type: ProfileType) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/** Local (8-digit) mock phone -> backend E.164 Burkina Faso format. */
function toBackendPhone(local: string) {
  if (!local) return local;
  const digits = local.replace(/\D/g, '');
  return local.startsWith('+226') ? local : `+226${digits.slice(-8)}`;
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [profileType, setProfileType] = useState<ProfileType>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isLiveBackend, setIsLiveBackend] = useState(false);

  // If a token was persisted from a previous session, try to restore it.
  useEffect(() => {
    (async () => {
      try {
        const token = await getAuthToken();
        if (token) {
          const user = await userApi.me();
          const adapted = adaptUser(user);
          setCurrentUser(adapted);
          setProfileType(adapted.typeProfile as ProfileType);
          setIsLiveBackend(true);
        }
      } catch {
        await setAuthToken(null);
      } finally {
        setAuthReady(true);
      }
    })();
  }, []);

  const applyBackendSession = (data: { token: string; user: any }) => {
    const user = adaptUser(data.user);
    setAuthToken(data.token);
    setCurrentUser(user);
    setProfileType(user.typeProfile as ProfileType);
    setIsLiveBackend(true);
    return user;
  };

  const login = async (telephone: string, motDePasse: string) => {
    try {
      const data = await authApi.login({ phone: toBackendPhone(telephone), password: motDePasse });
      const user = applyBackendSession(data);
      return { ok: true, profileType: user.typeProfile as ProfileType };
    } catch (err: any) {
      // Backend reachable but rejected the credentials -> surface the real error.
      if (err?.response) {
        return { ok: false, message: err.response.data?.message || 'Numéro ou mot de passe incorrect' };
      }
      // Backend unreachable (offline / not started) -> fall back to demo data so
      // the app stays usable without a running backend.
      const user = mockUsers.find((u) => u.telephone === telephone && u.motDePasse === motDePasse);
      if (user) {
        setCurrentUser(user);
        setProfileType(user.typeProfile as ProfileType);
        return { ok: true, profileType: user.typeProfile as ProfileType };
      }
      return { ok: false, message: 'Numéro ou mot de passe incorrect' };
    }
  };

  const requestLoginOtp = async (telephone: string) => {
    try {
      await authApi.requestLoginOtp({ phone: toBackendPhone(telephone) });
      return { ok: true };
    } catch (err: any) {
      if (err?.response) return { ok: false, message: err.response.data?.message };
      // Offline demo mode: no real SMS needed, OTPScreen accepts any 6 digits.
      return { ok: true };
    }
  };

  const verifyLoginOtp = async (telephone: string, code: string) => {
    try {
      const data = await authApi.verifyLoginOtp({ phone: toBackendPhone(telephone), code });
      const user = applyBackendSession(data);
      return { ok: true, profileType: user.typeProfile as ProfileType };
    } catch (err: any) {
      if (err?.response) return { ok: false, message: err.response.data?.message || 'Code invalide' };
      // Offline demo mode fallback.
      const user = mockUsers.find((u) => u.telephone === telephone);
      if (user) {
        setCurrentUser(user);
        setProfileType(user.typeProfile as ProfileType);
        return { ok: true, profileType: user.typeProfile as ProfileType };
      }
      return { ok: false, message: 'Aucun compte associé à ce numéro' };
    }
  };

  const logout = () => {
    setAuthToken(null);
    setCurrentUser(null);
    setProfileType(null);
    setIsLiveBackend(false);
  };

  const register = async (userData: any) => {
    const fullName = `${userData.prenom || ''} ${userData.nom || ''}`.trim();
    const phone = toBackendPhone(userData.telephone);
    try {
      await authApi.register({
        fullName,
        phone,
        password: userData.password || userData.motDePasse,
        email: userData.email || undefined,
        role: userData.typeProfile,
      });
      // The real backend requires phone verification (OTP) before issuing a
      // session token - the caller should route to the OTP screen next.
      return { ok: true, needsOtp: true };
    } catch (err: any) {
      if (err?.response) {
        return { ok: false, needsOtp: false, message: err.response.data?.message || 'Inscription impossible' };
      }
      // Offline demo mode: create a local session straight away, like the
      // original prototype did.
      const newUser = {
        id: `u${Date.now()}`,
        ...userData,
        photo: `https://ui-avatars.com/api/?name=${userData.prenom}+${userData.nom}&background=1A3A5C&color=fff`,
        dateInscription: new Date().toISOString().split('T')[0],
      };
      setCurrentUser(newUser);
      setProfileType(newUser.typeProfile || null);
      return { ok: true, needsOtp: false };
    }
  };

  const verifyRegistrationOtp = async (telephone: string, code: string) => {
    try {
      const data = await authApi.verifyRegistrationOtp({ phone: toBackendPhone(telephone), code });
      const user = applyBackendSession(data);
      return { ok: true, profileType: user.typeProfile as ProfileType };
    } catch (err: any) {
      return { ok: false, message: err?.response?.data?.message || 'Code invalide' };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        profileType,
        authReady,
        isLiveBackend,
        login,
        requestLoginOtp,
        verifyLoginOtp,
        logout,
        register,
        verifyRegistrationOtp,
        setProfileType,
      }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
