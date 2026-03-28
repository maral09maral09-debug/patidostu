import React from 'react';
import { Search, Filter, X } from 'lucide-react';

interface PetFilterProps {
  onFilterChange: (filters: any) => void;
  filters: any;
}

export const PetFilter: React.FC<PetFilterProps> = ({ onFilterChange, filters }) => {
  const types = ['Hepsi', 'Kedi', 'Köpek', 'Kuş', 'Tavşan', 'Diğer'];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg p-4 pb-6 rounded-t-[32px] shadow-[0_-10px_40px_rgba(0,0,0,0.1)] border-t border-gray-100 md:relative md:bottom-auto md:p-6 md:rounded-3xl md:shadow-sm md:border md:mb-8 md:bg-white md:pb-6 md:rounded-t-3xl">
      <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
        {/* Desktop Search */}
        <div className="flex-1 relative hidden md:block">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Irk veya isim ara..." 
            className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all outline-none text-sm"
            value={filters.search}
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
          />
        </div>

        {/* Categories - Scrollable */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
          {types.map((type) => (
            <button
              key={type}
              onClick={() => onFilterChange({ ...filters, type: type === 'Hepsi' ? '' : type })}
              className={`px-5 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                (type === 'Hepsi' && !filters.type) || filters.type === type
                  ? 'bg-orange-500 text-white shadow-lg shadow-orange-100'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Mobile Search & City & Gender */}
        <div className="flex items-center justify-between md:justify-start space-x-2">
          <div className="flex-1 md:hidden relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="Ara..." 
              className="w-full pl-9 pr-3 py-2.5 bg-gray-100 border-none rounded-xl focus:ring-2 focus:ring-orange-500 transition-all outline-none text-xs font-medium"
              value={filters.search}
              onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
            />
          </div>
          
          <div className="relative">
            <select 
              className="bg-gray-100 border-none rounded-xl px-4 py-2.5 text-xs md:text-sm font-bold focus:ring-2 focus:ring-orange-500 outline-none cursor-pointer appearance-none pr-8"
              value={filters.gender}
              onChange={(e) => onFilterChange({ ...filters, gender: e.target.value })}
            >
              <option value="">Cinsiyet</option>
              <option value="Erkek">Erkek</option>
              <option value="Dişi">Dişi</option>
            </select>
            <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
              <Filter size={14} />
            </div>
          </div>

          <div className="relative">
            <select 
              className="bg-gray-100 border-none rounded-xl px-4 py-2.5 text-xs md:text-sm font-bold focus:ring-2 focus:ring-orange-500 outline-none cursor-pointer appearance-none pr-8"
              value={filters.age}
              onChange={(e) => onFilterChange({ ...filters, age: e.target.value })}
            >
              <option value="">Yaş</option>
              <option value="Yavru">Yavru</option>
              <option value="Genç">Genç</option>
              <option value="Yetişkin">Yetişkin</option>
              <option value="Yaşlı">Yaşlı</option>
            </select>
            <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
              <Filter size={14} />
            </div>
          </div>

          <div className="relative">
            <select 
              className="bg-gray-100 border-none rounded-xl px-4 py-2.5 text-xs md:text-sm font-bold focus:ring-2 focus:ring-orange-500 outline-none cursor-pointer appearance-none pr-8"
              value={filters.city}
              onChange={(e) => onFilterChange({ ...filters, city: e.target.value })}
            >
              <option value="">Şehir</option>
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
            <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
              <Filter size={14} />
            </div>
          </div>
          
          {(filters.search || filters.type || filters.city || filters.gender || filters.age) && (
            <button 
              onClick={() => onFilterChange({ search: '', type: '', city: '', gender: '', age: '' })}
              className="p-2.5 text-gray-400 hover:text-red-500 transition-colors bg-gray-100 rounded-xl"
              title="Filtreleri Temizle"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
