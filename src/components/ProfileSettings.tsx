import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { updateProfile, User as FirebaseUser } from 'firebase/auth';
import { User, Camera, Save, AlertCircle, CheckCircle, Upload, MapPin, Phone, MessageSquare, Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { compressImage } from '../lib/imageUtils';

interface ProfileSettingsProps {
  onBack: () => void;
}

export const ProfileSettings: React.FC<ProfileSettingsProps> = ({ onBack }) => {
  const [user, setUser] = useState<FirebaseUser | null>(auth.currentUser);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    displayName: user?.displayName || '',
    photoURL: user?.photoURL || '',
    bio: '',
    city: '',
    phoneNumber: '',
    petPreferences: ''
  });

  useEffect(() => {
    const fetchUserData = async () => {
      if (!auth.currentUser) return;
      try {
        const userDoc = await getDoc(doc(db, 'users', auth.currentUser.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          setFormData({
            displayName: data.displayName || auth.currentUser.displayName || '',
            photoURL: data.photoURL || auth.currentUser.photoURL || '',
            bio: data.bio || '',
            city: data.city || '',
            phoneNumber: data.phoneNumber || '',
            petPreferences: data.petPreferences || ''
          });
        }
      } catch (err) {
        console.error("Error fetching user data:", err);
      }
    };
    fetchUserData();
  }, [user]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const compressedBase64 = await compressImage(file, 400, 400, 0.6);
      setFormData(prev => ({ ...prev, photoURL: compressedBase64 }));
    } catch (err) {
      console.error("Image upload error:", err);
      setError("Resim yüklenirken bir hata oluştu.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // Update Auth Profile
      await updateProfile(auth.currentUser, {
        displayName: formData.displayName,
        photoURL: formData.photoURL
      });

      // Update Firestore User Doc
      const userRef = doc(db, 'users', auth.currentUser.uid);
      await updateDoc(userRef, {
        ...formData,
        updatedAt: new Date()
      });

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error("Error updating profile:", err);
      setError("Profil güncellenirken bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-xl mx-auto bg-white rounded-[40px] shadow-xl border border-gray-100 overflow-hidden"
    >
      <div className="bg-orange-500 p-8 text-white">
        <h2 className="text-3xl font-black mb-2">Profil Ayarları</h2>
        <p className="text-orange-100">Hesap bilgilerinizi buradan güncelleyebilirsiniz.</p>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-2xl flex items-center space-x-2 text-sm">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="bg-green-50 text-green-600 p-4 rounded-2xl flex items-center space-x-2 text-sm">
            <CheckCircle size={18} />
            <span>Profil başarıyla güncellendi!</span>
          </div>
        )}

        <div className="flex flex-col items-center mb-8">
          <div className="relative group">
            <img 
              src={formData.photoURL || `https://ui-avatars.com/api/?name=${formData.displayName}`} 
              alt="Profile" 
              className="w-32 h-32 rounded-full border-4 border-orange-100 object-cover"
            />
            <label className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white cursor-pointer">
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleImageUpload}
                disabled={uploading}
              />
              {uploading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Camera size={24} />
              )}
            </label>
          </div>
          <p className="mt-4 text-xs text-gray-400 font-bold uppercase tracking-widest">Profil Fotoğrafı</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Ad Soyad</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                required
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all outline-none"
                placeholder="Adınız Soyadınız"
                value={formData.displayName}
                onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Şehir</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="text" 
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all outline-none"
                  placeholder="Hangi şehirdesiniz?"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Telefon</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="tel" 
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all outline-none"
                  placeholder="05xx xxx xx xx"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Hakkımda</label>
            <div className="relative">
              <MessageSquare className="absolute left-4 top-6 text-gray-400" size={18} />
              <textarea 
                rows={3}
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all outline-none resize-none"
                placeholder="Kendinizden biraz bahsedin..."
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Evcil Hayvan Tercihleri</label>
            <div className="relative">
              <Heart className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all outline-none"
                placeholder="Örn: Yavru kedi, Golden Retriever vb."
                value={formData.petPreferences}
                onChange={(e) => setFormData({ ...formData, petPreferences: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Profil Fotoğrafı</label>
            <label className="flex items-center justify-center w-full p-4 bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl cursor-pointer hover:border-orange-500 hover:bg-orange-50 transition-all group">
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleImageUpload}
                disabled={uploading}
              />
              <div className="flex items-center space-x-2 text-gray-500 group-hover:text-orange-600">
                <Upload size={18} />
                <span className="text-sm font-bold">Fotoğraf Seç</span>
              </div>
            </label>
          </div>
        </div>

        <div className="flex space-x-4 pt-4">
          <button 
            type="button"
            onClick={onBack}
            className="flex-1 py-4 px-6 rounded-2xl font-bold text-gray-500 hover:bg-gray-50 transition-all"
          >
            İptal
          </button>
          <button 
            type="submit"
            disabled={loading}
            className="flex-1 bg-orange-500 text-white py-4 px-6 rounded-2xl font-bold hover:bg-orange-600 transition-all shadow-xl shadow-orange-100 flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            {loading ? (
              <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Save size={20} />
                <span>Kaydet</span>
              </>
            )}
          </button>
        </div>
      </form>
    </motion.div>
  );
};
