import React, { useState, useEffect } from 'react';
import { auth, loginWithGoogle, logout } from '../firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { LogIn, LogOut, PlusCircle, MessageSquare, Home, User, Menu, X, PawPrint, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface NavbarProps {
  onNavigate: (page: string) => void;
  currentPage: string;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, currentPage }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsubscribe();
  }, []);

  const handleNavigate = (page: string) => {
    onNavigate(page);
    setIsMenuOpen(false);
  };

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center">
            {/* Mobile Menu Toggle */}
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 -ml-2 text-gray-500 hover:text-orange-500 transition-colors"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            <div 
              className="flex items-center cursor-pointer group ml-2 md:ml-0"
              onClick={() => handleNavigate('home')}
            >
              <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-orange-200 group-hover:scale-110 transition-transform">
                <Home size={24} />
              </div>
              <span className="ml-3 text-xl font-bold text-gray-900 tracking-tight hidden sm:block">PatiDostu</span>
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-8">
            <button 
              onClick={() => onNavigate('home')}
              className={`text-sm font-medium transition-colors ${currentPage === 'home' ? 'text-orange-500' : 'text-gray-500 hover:text-gray-900'}`}
            >
              İlanlar
            </button>
            {user && (
              <>
                <button 
                  onClick={() => onNavigate('my-listings')}
                  className={`text-sm font-medium transition-colors ${currentPage === 'my-listings' ? 'text-orange-500' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  İlanlarım
                </button>
                <button 
                  onClick={() => onNavigate('messages')}
                  className={`text-sm font-medium transition-colors ${currentPage === 'messages' ? 'text-orange-500' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  Mesajlar
                </button>
                <button 
                  onClick={() => onNavigate('profile')}
                  className={`text-sm font-medium transition-colors ${currentPage === 'profile' ? 'text-orange-500' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  Profil
                </button>
              </>
            )}
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => onNavigate('create')}
                  className="hidden sm:flex items-center space-x-2 bg-orange-500 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-orange-600 transition-all shadow-md shadow-orange-100"
                >
                  <PlusCircle size={18} />
                  <span>İlan Ver</span>
                </button>
                <button 
                  onClick={() => onNavigate('profile')}
                  className="flex items-center space-x-2 pl-4 border-l border-gray-100 group"
                  title="Profil Ayarları"
                >
                  <img 
                    src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
                    alt="Profile" 
                    className="w-8 h-8 rounded-full border-2 border-orange-100 group-hover:border-orange-500 transition-colors"
                  />
                </button>
                <button 
                  onClick={logout}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                  title="Çıkış Yap"
                >
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <button
                onClick={loginWithGoogle}
                className="flex items-center space-x-2 bg-gray-900 text-white px-6 py-2 rounded-full text-sm font-medium hover:bg-gray-800 transition-all"
              >
                <LogIn size={18} />
                <span>Giriş Yap</span>
              </button>
            )}
          </div>
        </div>
      </div>
      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden"
            />
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-72 bg-white shadow-2xl z-50 md:hidden flex flex-col"
            >
              <div className="p-6 border-b border-gray-50 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center text-white">
                    <PawPrint size={18} />
                  </div>
                  <span className="font-bold text-gray-900">PatiDostu</span>
                </div>
                <button onClick={() => setIsMenuOpen(false)} className="text-gray-400">
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
                <button 
                  onClick={() => handleNavigate('home')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl font-bold transition-all ${currentPage === 'home' ? 'bg-orange-50 text-orange-600' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                  <Home size={20} />
                  <span>Anasayfa</span>
                </button>
                
                <button 
                  onClick={() => handleNavigate('home')}
                  className="w-full flex items-center space-x-3 px-4 py-3 rounded-2xl font-bold text-gray-500 hover:bg-gray-50 transition-all"
                >
                  <PawPrint size={20} />
                  <span>İlanlar</span>
                </button>

                {user ? (
                  <>
                    <button 
                      onClick={() => handleNavigate('my-listings')}
                      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl font-bold transition-all ${currentPage === 'my-listings' ? 'bg-orange-50 text-orange-600' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                      <PlusCircle size={20} />
                      <span>İlanlarım</span>
                    </button>
                    <button 
                      onClick={() => handleNavigate('messages')}
                      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl font-bold transition-all ${currentPage === 'messages' ? 'bg-orange-50 text-orange-600' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                      <MessageSquare size={20} />
                      <span>Mesajlar</span>
                    </button>
                    
                    <div className="pt-4 mt-4 border-t border-gray-50">
                      <p className="px-4 mb-2 text-[10px] text-gray-400 font-bold uppercase tracking-widest">Hesabım</p>
                      <div 
                        onClick={() => handleNavigate('profile')}
                        className="flex items-center space-x-3 px-4 py-3 bg-gray-50 rounded-2xl mb-2 cursor-pointer hover:bg-orange-50 transition-colors"
                      >
                        <img 
                          src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
                          alt="Profile" 
                          className="w-10 h-10 rounded-full border-2 border-white shadow-sm"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-gray-900 truncate text-sm">{user.displayName}</p>
                          <p className="text-[10px] text-gray-400 truncate">{user.email}</p>
                        </div>
                        <ChevronRight size={16} className="text-gray-300" />
                      </div>
                      <button 
                        onClick={() => {
                          logout();
                          setIsMenuOpen(false);
                        }}
                        className="w-full flex items-center space-x-3 px-4 py-3 rounded-2xl font-bold text-red-500 hover:bg-red-50 transition-all"
                      >
                        <LogOut size={20} />
                        <span>Çıkış Yap</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <button 
                    onClick={() => {
                      loginWithGoogle();
                      setIsMenuOpen(false);
                    }}
                    className="w-full flex items-center space-x-3 px-4 py-3 rounded-2xl font-bold bg-gray-900 text-white hover:bg-gray-800 transition-all"
                  >
                    <LogIn size={20} />
                    <span>Giriş Yap</span>
                  </button>
                )}
              </div>

              <div className="p-6 text-center">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">PatiDostu v1.0</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </nav>
  );
};
