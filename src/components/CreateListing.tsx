import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, addDoc, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { Camera, MapPin, Info, CheckCircle, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { PetListing } from '../types';

interface CreateListingProps {
  onSuccess: () => void;
  onCancel: () => void;
  editPet?: PetListing | null;
}

export const CreateListing: React.FC<CreateListingProps> = ({ onSuccess, onCancel, editPet }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsubscribe();
  }, []);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: editPet?.name || '',
    type: editPet?.type || 'Kedi',
    breed: editPet?.breed || '',
    age: editPet?.age || '',
    gender: editPet?.gender || 'Erkek',
    city: editPet?.city || '',
    description: editPet?.description || '',
    imageUrl: editPet?.images?.[0] || ''
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError("Dosya boyutu çok büyük (Maksimum 5MB).");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 600;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.6); // Compress to stay under 1MB
        setFormData({ ...formData, imageUrl: dataUrl });
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      if (!formData.imageUrl) {
        setError("Lütfen en az bir fotoğraf yükleyin.");
        setLoading(false);
        return;
      }

      if (editPet) {
        const petRef = doc(db, 'pets', editPet.id);
        await updateDoc(petRef, {
          ...formData,
          images: [formData.imageUrl],
          updatedAt: serverTimestamp()
        });
      } else {
        await addDoc(collection(db, 'pets'), {
          ...formData,
          ownerId: user.uid,
          status: 'Müsait',
          images: [formData.imageUrl],
          createdAt: serverTimestamp()
        });
      }
      onSuccess();
    } catch (err) {
      console.error("Error saving pet:", err);
      setError("İlan kaydedilirken bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-2xl mx-auto bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden"
    >
      <div className="bg-orange-500 p-8 text-white">
        <h2 className="text-3xl font-bold mb-2">{editPet ? 'İlanı Düzenle' : 'Yeni İlan Oluştur'}</h2>
        <p className="text-orange-100">{editPet ? 'İlan bilgilerini güncelleyin.' : 'Dostunuz için en iyi yuvayı bulalım.'}</p>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-2xl flex items-center space-x-3 border border-red-100">
            <AlertCircle size={20} />
            <span className="text-sm font-medium">{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Dostunuzun Adı</label>
            <input 
              required
              type="text" 
              className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 outline-none transition-all"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Pamuk, Karabaş vb."
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Tür</label>
            <select 
              className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 outline-none transition-all cursor-pointer"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            >
              <option value="Kedi">Kedi</option>
              <option value="Köpek">Köpek</option>
              <option value="Kuş">Kuş</option>
              <option value="Tavşan">Tavşan</option>
              <option value="Diğer">Diğer</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Irk / Cins</label>
            <input 
              required
              type="text" 
              className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 outline-none transition-all"
              value={formData.breed}
              onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
              placeholder="Van Kedisi, Golden vb."
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Şehir</label>
            <select 
              required
              className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 outline-none transition-all cursor-pointer"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            >
              <option value="">Şehir Seçin</option>
              <option value="İstanbul">İstanbul</option>
              <option value="Ankara">Ankara</option>
              <option value="İzmir">İzmir</option>
              <option value="Bursa">Bursa</option>
              <option value="Antalya">Antalya</option>
              <option value="Adana">Adana</option>
              <option value="Konya">Konya</option>
              <option value="Gaziantep">Gaziantep</option>
              <option value="Mersin">Mersin</option>
              <option value="Diyarbakır">Diyarbakır</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Yaş Grubu</label>
            <select 
              required
              className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 outline-none transition-all cursor-pointer"
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
            >
              <option value="">Yaş Grubu Seçin</option>
              <option value="Yavru">Yavru (0-1 yaş)</option>
              <option value="Genç">Genç (1-3 yaş)</option>
              <option value="Yetişkin">Yetişkin (3-7 yaş)</option>
              <option value="Yaşlı">Yaşlı (7+ yaş)</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Cinsiyet</label>
            <div className="flex space-x-4">
              {['Erkek', 'Dişi'].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setFormData({ ...formData, gender: g as any })}
                  className={`flex-1 py-3 rounded-2xl text-sm font-bold transition-all ${
                    formData.gender === g 
                      ? 'bg-orange-500 text-white shadow-lg shadow-orange-100' 
                      : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-700 ml-1">Fotoğraf Yükle</label>
          <div className="flex flex-col space-y-4">
            <div className="relative group">
              <input 
                type="file" 
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                id="pet-image-upload"
              />
              <label 
                htmlFor="pet-image-upload"
                className="flex flex-col items-center justify-center w-full h-48 bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl cursor-pointer hover:bg-gray-100 hover:border-orange-300 transition-all group"
              >
                {formData.imageUrl ? (
                  <div className="relative w-full h-full p-2">
                    <img 
                      src={formData.imageUrl} 
                      alt="Preview" 
                      className="w-full h-full object-contain rounded-2xl"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-2xl">
                      <p className="text-white text-sm font-bold">Değiştirmek için tıkla</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center space-y-2">
                    <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-orange-500">
                      <Camera size={24} />
                    </div>
                    <p className="text-sm font-bold text-gray-500">Fotoğraf seçmek için tıkla</p>
                    <p className="text-xs text-gray-400">JPG, PNG (Maks 5MB)</p>
                  </div>
                )}
              </label>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-700 ml-1">Açıklama</label>
          <textarea 
            rows={4}
            className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 outline-none transition-all resize-none"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Dostunuzun huyu, suyu, aşı durumu vb. hakkında bilgi verin."
          />
        </div>

        <div className="flex items-center space-x-4 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-4 rounded-2xl text-sm font-bold text-gray-500 hover:bg-gray-50 transition-all"
          >
            İptal
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-4 bg-orange-500 text-white rounded-2xl text-sm font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-100 disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <CheckCircle size={20} />
                <span>{editPet ? 'Güncelle' : 'İlanı Yayınla'}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </motion.div>
  );
};
