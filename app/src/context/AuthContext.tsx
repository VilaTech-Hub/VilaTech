import { createContext, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  onAuthStateChanged,
  signOut,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { auth } from '../config/firebase';
import { DOMINIO_AUTORIZADO, MENSAGEM_DOMINIO, emailAutorizado } from '../lib/dominioAutorizado';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  logout: () => Promise<void>;
  login: (email: string, pass: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/** Encerra a sessão de quem não tem e-mail institucional verificado e avisa quem chamou. */
async function exigirDominio(user: User | null) {
  if (user && !emailAutorizado(user)) {
    if (auth) await signOut(auth);
    throw new Error(MENSAGEM_DOMINIO);
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser && !emailAutorizado(currentUser)) {
        // Sessão antiga de conta de fora do domínio: não entra nas áreas internas.
        signOut(auth!).catch(() => {});
        setUser(null);
      } else {
        setUser(currentUser);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const login = async (email: string, pass: string) => {
    if (!auth) throw new Error('Auth not initialized');
    if (!email.toLowerCase().trim().endsWith(`@${DOMINIO_AUTORIZADO}`)) throw new Error(MENSAGEM_DOMINIO);
    const cred = await signInWithEmailAndPassword(auth, email, pass);
    await exigirDominio(cred.user);
  };

  const loginWithGoogle = async () => {
    if (!auth) throw new Error('Auth not initialized');
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ hd: DOMINIO_AUTORIZADO, prompt: 'select_account' });
    const cred = await signInWithPopup(auth, provider);
    await exigirDominio(cred.user);
  };

  const logout = () => {
    if (!auth) return Promise.resolve();
    return signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, loading, logout, login, loginWithGoogle }}>
      {!loading && children}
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
