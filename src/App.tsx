/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { db, auth, loginWithGoogle } from './firebase';
import { collection, query, orderBy, onSnapshot, where, addDoc, serverTimestamp, getDocs, doc, setDoc, getDoc, deleteDoc } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { Navbar } from './components/Navbar';
import { PetCard } from './components/PetCard';
import { PetFilter } from './components/PetFilter';
import { CreateListing } from './components/CreateListing';
import { ChatWindow } from './components/ChatWindow';
import { ProfileSettings } from './components/ProfileSettings';
import { PetListing, ChatRoom } from './types';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageSquare, MapPin, Calendar, Info, X, PawPrint, ChevronRight } from 'lucide-react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState('home');
  const [pets, setPets] = useState<PetListing[]>([]);
  const [filters, setFilters] = useState({ search: '', type: '', city: '', gender: '', age: '' });
  const [selectedPet, setSelectedPet] = useState<PetListing | null>(null);
  const [editingPet, setEditingPet] = useState<PetListing | null>(null);
  const [activeChatRoomId, setActiveChatRoomId] = useState<string | null>(null);
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);

  // Listen for auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Sync user profile to Firestore
  useEffect(() => {
    if (user) {
      const syncUser = async () => {
        const userRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userRef);
        if (!userDoc.exists()) {
          await setDoc(userRef, {
            uid: user.uid,
            displayName: user.displayName,
            email: user.email,
            photoURL: user.photoURL,
            createdAt: serverTimestamp()
          });
        }
      };
      syncUser();
    }
  }, [user]);

  // Fetch Pets
  useEffect(() => {
    let q = query(collection(db, 'pets'), orderBy('createdAt', 'desc'));

    if (currentPage === 'my-listings' && user) {
      q = query(collection(db, 'pets'), where('ownerId', '==', user.uid), orderBy('createdAt', 'desc'));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const petList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as PetListing[];
      setPets(petList);
    });

    return () => unsubscribe();
  }, [currentPage, user]);

  // Fetch Chat Rooms
  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'chatRooms'),
      where('participants', 'array-contains', user.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const rooms = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ChatRoom[];
      setChatRooms(rooms);
    });

    return () => unsubscribe();
  }, [user]);

  const filteredPets = pets.filter(pet => {
    const matchesSearch = pet.breed.toLowerCase().includes(filters.search.toLowerCase()) || 
                         pet.name.toLowerCase().includes(filters.search.toLowerCase());
    const matchesType = !filters.type || pet.type === filters.type;
    const matchesCity = !filters.city || pet.city === filters.city;
    const matchesGender = !filters.gender || pet.gender === filters.gender;
    const matchesAge = !filters.age || (pet.age && pet.age.toLowerCase().includes(filters.age.toLowerCase()));
    return matchesSearch && matchesType && matchesCity && matchesGender && matchesAge;
  });

  const handleStartChat = async (pet: PetListing) => {
    if (!user) {
      loginWithGoogle();
      return;
    }

    if (user.uid === pet.ownerId) {
      alert("Kendi ilanınıza mesaj atamazsınız.");
      return;
    }

    // Check if room exists
    const q = query(
      collection(db, 'chatRooms'),
      where('petId', '==', pet.id),
      where('participants', 'array-contains', user.uid)
    );
    
    const snapshot = await getDocs(q);
    let roomId = '';

    if (snapshot.empty) {
      const newRoom = await addDoc(collection(db, 'chatRooms'), {
        petId: pet.id,
        participants: [user.uid, pet.ownerId],
        updatedAt: serverTimestamp()
      });
      roomId = newRoom.id;
    } else {
      roomId = snapshot.docs[0].id;
    }

    setActiveChatRoomId(roomId);
    setCurrentPage('chat');
    setSelectedPet(null);
  };

  const handleDeletePet = async (petId: string) => {
    if (!window.confirm('Bu ilanı silmek istediğinize emin misiniz?')) return;
    
    try {
      await deleteDoc(doc(db, 'pets', petId));
    } catch (error) {
      console.error("Error deleting pet:", error);
      alert("İlan silinirken bir hata oluştu.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      <Navbar onNavigate={setCurrentPage} currentPage={currentPage} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {currentPage === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pb-32 md:pb-0"
            >
              <div className="mb-12 text-center max-w-2xl mx-auto">
                <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-4 tracking-tight">
                  Yeni Bir <span className="text-orange-500">Dost</span> Edinmeye Hazır Mısın?
                </h1>
                <p className="text-gray-500 text-lg">
                  Binlerce evcil hayvan sıcak bir yuva bekliyor. Hemen keşfetmeye başla.
                </p>
              </div>

              <PetFilter filters={filters} onFilterChange={setFilters} />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {filteredPets.map(pet => (
                  <PetCard 
                    key={pet.id} 
                    pet={pet} 
                    onClick={() => setSelectedPet(pet)}
                    onMessage={(e) => {
                      e.stopPropagation();
                      handleStartChat(pet);
                    }}
                  />
                ))}
              </div>

              {filteredPets.length === 0 && (
                <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                  <PawPrint size={48} className="mx-auto text-gray-300 mb-4" />
                  <h3 className="text-xl font-bold text-gray-900">İlan Bulunamadı</h3>
                  <p className="text-gray-500">Arama kriterlerini değiştirmeyi deneyebilirsin.</p>
                </div>
              )}
            </motion.div>
          )}

          {currentPage === 'my-listings' && (
            <motion.div 
              key="my-listings"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-bold">İlanlarım</h2>
                <button 
                  onClick={() => setCurrentPage('create')}
                  className="bg-orange-500 text-white px-6 py-3 rounded-2xl font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-100"
                >
                  Yeni İlan Ver
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {pets.map(pet => (
                  <PetCard 
                    key={pet.id} 
                    pet={pet} 
                    onClick={() => setSelectedPet(pet)}
                    onMessage={(e) => {
                      e.stopPropagation();
                      handleStartChat(pet);
                    }}
                    isOwner={true}
                    onEdit={(e) => {
                      e.stopPropagation();
                      setEditingPet(pet);
                      setCurrentPage('create');
                    }}
                    onDelete={(e) => {
                      e.stopPropagation();
                      handleDeletePet(pet.id);
                    }}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {currentPage === 'create' && (
            <CreateListing 
              editPet={editingPet || undefined}
              onSuccess={() => {
                setCurrentPage('home');
                setEditingPet(null);
              }} 
              onCancel={() => {
                setCurrentPage('home');
                setEditingPet(null);
              }} 
            />
          )}

          {currentPage === 'messages' && (
            <motion.div 
              key="messages"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-2xl mx-auto"
            >
              <h2 className="text-3xl font-bold mb-8">Mesajlarım</h2>
              <div className="space-y-4">
                {chatRooms.map(room => (
                  <div 
                    key={room.id}
                    onClick={() => {
                      setActiveChatRoomId(room.id);
                      setCurrentPage('chat');
                    }}
                    className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600">
                        <MessageSquare size={24} />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">Sohbet #{room.id.slice(0, 4)}</h3>
                        <p className="text-sm text-gray-500 truncate max-w-[200px]">
                          {room.lastMessage || 'Mesajlaşmaya başlayın...'}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="text-gray-300 group-hover:text-orange-500 transition-colors" />
                  </div>
                ))}
                {chatRooms.length === 0 && (
                  <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                    <MessageSquare size={48} className="mx-auto text-gray-300 mb-4" />
                    <h3 className="text-xl font-bold text-gray-900">Mesaj Kutun Boş</h3>
                    <p className="text-gray-500">İlan sahipleriyle iletişime geçerek başlayabilirsin.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {currentPage === 'chat' && activeChatRoomId && (
            <ChatWindow 
              roomId={activeChatRoomId} 
              onBack={() => setCurrentPage('messages')} 
            />
          )}

          {currentPage === 'profile' && (
            <ProfileSettings 
              onBack={() => setCurrentPage('home')} 
            />
          )}
        </AnimatePresence>

        {/* Pet Detail Modal */}
        <AnimatePresence>
          {selectedPet && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={() => setSelectedPet(null)}
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative w-full max-w-4xl bg-white rounded-[40px] shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]"
              >
                <button 
                  onClick={() => setSelectedPet(null)}
                  className="absolute top-6 right-6 z-10 w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/40 transition-all"
                >
                  <X size={24} />
                </button>

                <div className="md:w-1/2 h-64 md:h-auto relative">
                  <img 
                    src={selectedPet.images?.[0] || `https://picsum.photos/seed/${selectedPet.id}/1200/1600`} 
                    alt={selectedPet.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute bottom-8 left-8 right-8">
                    <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20 text-white">
                      <h2 className="text-4xl font-black mb-2">{selectedPet.name}</h2>
                      <div className="flex items-center space-x-4 text-sm font-medium opacity-90">
                        <span className="bg-orange-500 px-3 py-1 rounded-full">{selectedPet.type}</span>
                        <span>{selectedPet.breed}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="md:w-1/2 p-8 md:p-12 overflow-y-auto">
                  <div className="space-y-8">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-gray-50 p-4 rounded-3xl flex items-center space-x-3">
                        <div className="w-10 h-10 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600">
                          <MapPin size={20} />
                        </div>
                        <div>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Konum</p>
                          <p className="text-sm font-bold text-gray-900">{selectedPet.city}</p>
                        </div>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-3xl flex items-center space-x-3">
                        <div className="w-10 h-10 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600">
                          <Calendar size={20} />
                        </div>
                        <div>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Yaş</p>
                          <p className="text-sm font-bold text-gray-900">{selectedPet.age || 'Bilinmiyor'}</p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-lg font-bold text-gray-900 mb-3 flex items-center space-x-2">
                        <Info size={20} className="text-orange-500" />
                        <span>Hakkında</span>
                      </h4>
                      <p className="text-gray-600 leading-relaxed">
                        {selectedPet.description || 'Bu dostumuz hakkında henüz bir açıklama girilmemiş.'}
                      </p>
                    </div>

                    <div className="pt-8 border-t border-gray-100">
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400">
                            <Heart size={24} />
                          </div>
                          <div>
                            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">İlan Sahibi</p>
                            <p className="font-bold text-gray-900">Gizli Profil</p>
                          </div>
                        </div>
                      </div>

                      <button 
                        onClick={() => handleStartChat(selectedPet)}
                        className="w-full bg-orange-500 text-white py-5 rounded-3xl font-black text-lg hover:bg-orange-600 transition-all shadow-xl shadow-orange-100 flex items-center justify-center space-x-3"
                      >
                        <MessageSquare size={24} />
                        <span>Sahiplenmek İçin Mesaj At</span>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>

      <footer className="bg-white border-t border-gray-100 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <PawPrint className="text-orange-500" size={24} />
            <span className="text-xl font-bold text-gray-900">PatiDostu</span>
          </div>
          <p className="text-gray-400 text-sm">© 2026 PatiDostu. Tüm dostlarımıza sıcak bir yuva dileğiyle.</p>
        </div>
      </footer>
    </div>
  );
}
