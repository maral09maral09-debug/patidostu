import React from 'react';
import { PetListing } from '../types';
import { MapPin, Calendar, Heart, MessageSquare, Edit3, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface PetCardProps {
  pet: PetListing;
  onClick: () => void;
  onMessage: (e: React.MouseEvent) => void;
  onEdit?: (e: React.MouseEvent) => void;
  onDelete?: (e: React.MouseEvent) => void;
  isOwner?: boolean;
}

export const PetCard: React.FC<PetCardProps> = ({ pet, onClick, onMessage, onEdit, onDelete, isOwner }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer border border-gray-100 group"
      onClick={onClick}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img 
          src={pet.images?.[0] || `https://picsum.photos/seed/${pet.id}/800/600`} 
          alt={pet.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-4 left-4">
          <span className="bg-white/90 backdrop-blur-sm text-orange-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm">
            {pet.type}
          </span>
        </div>
        <button 
          className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-gray-400 hover:text-red-500 transition-colors shadow-sm"
          onClick={(e) => { e.stopPropagation(); /* Favorite logic */ }}
        >
          <Heart size={20} />
        </button>
      </div>

      <div className="p-6">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-bold text-gray-900 group-hover:text-orange-500 transition-colors">{pet.name}</h3>
          <span className="text-xs font-medium text-gray-400 bg-gray-50 px-2 py-1 rounded-md">{pet.breed}</span>
        </div>

        <div className="flex items-center space-x-4 text-sm text-gray-500 mb-6">
          <div className="flex items-center space-x-1">
            <MapPin size={14} className="text-orange-400" />
            <span>{pet.city}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Calendar size={14} className="text-orange-400" />
            <span>{pet.age || 'Yaş Bilinmiyor'}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-50">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-xs">
              {pet.ownerId.slice(0, 2).toUpperCase()}
            </div>
            <span className="text-xs font-medium text-gray-600">İlan Sahibi</span>
          </div>
          <div className="flex items-center space-x-3">
            {isOwner && (
              <div className="flex items-center space-x-1">
                {onEdit && (
                  <button 
                    onClick={onEdit}
                    className="p-1.5 text-gray-400 hover:text-orange-500 transition-colors"
                    title="Düzenle"
                  >
                    <Edit3 size={18} />
                  </button>
                )}
                {onDelete && (
                  <button 
                    onClick={onDelete}
                    className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                    title="Sil"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            )}
            <button 
              onClick={onMessage}
              className="flex items-center space-x-2 text-orange-500 hover:text-orange-600 font-bold text-sm transition-colors"
            >
              <MessageSquare size={16} />
              <span>Mesaj At</span>
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
