import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Phone, Clock, Search, Navigation } from 'lucide-react';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

// Fix for Leaflet marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface Pharmacy {
  _id: string;
  pharmacyName: string;
  address: string;
  wilaya: string;
  phone: string;
  location: {
    coordinates: [number, number]; // [lng, lat]
  };
  isOpen: boolean;
  openingHours: string;
}

export const PharmaciesPage: React.FC = () => {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWilaya, setSelectedWilaya] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['pharmacies', searchTerm, selectedWilaya],
    queryFn: async () => {
      const response = await api.get('/pharmacies', {
        params: {
          search: searchTerm,
          wilaya: selectedWilaya,
          limit: 100,
        },
      });
      return response.data.data;
    },
  });

  const pharmacies: Pharmacy[] = data || [];

  // Default center: Algiers
  const defaultCenter: [number, number] = [36.7538, 3.0588];

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          {t('pharmacies.title')}
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          {t('pharmacies.findNearby')}
        </p>
      </div>

      <Card className="flex flex-col md:flex-row gap-4 p-4">
        <div className="flex-1">
          <Input
            placeholder="Rechercher une pharmacie..."
            leftIcon={<Search size={18} />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex-1 md:max-w-xs">
          <select
            className="select"
            value={selectedWilaya}
            onChange={(e) => setSelectedWilaya(e.target.value)}
          >
            <option value="">Toutes les wilayas</option>
            <option value="Alger">Alger</option>
            <option value="Oran">Oran</option>
            <option value="Constantine">Constantine</option>
            {/* Add more wilayas here */}
          </select>
        </div>
      </Card>

      <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
        {/* List View */}
        <div className="w-full lg:w-1/3 flex flex-col gap-4 overflow-y-auto pr-2 no-scrollbar">
          {isLoading ? (
            <div className="text-center py-8 text-slate-500">Chargement...</div>
          ) : pharmacies.length === 0 ? (
            <div className="text-center py-8 text-slate-500">{t('pharmacies.noPharmacies')}</div>
          ) : (
            pharmacies.map((pharmacy) => (
              <Card key={pharmacy._id} className="p-4 hover:border-teal-500 cursor-pointer transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                    {pharmacy.pharmacyName}
                  </h3>
                  <span className={`text-xs px-2 py-1 rounded-full ${pharmacy.isOpen ? 'bg-emerald-500/20 text-emerald-500' : 'bg-red-500/20 text-red-500'}`}>
                    {pharmacy.isOpen ? 'Ouvert' : 'Fermé'}
                  </span>
                </div>
                
                <div className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
                  <div className="flex items-start gap-2">
                    <MapPin size={16} className="mt-0.5 text-slate-400" />
                    <span>{pharmacy.address}, {pharmacy.wilaya}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone size={16} className="text-slate-400" />
                    <span>{pharmacy.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={16} className="text-slate-400" />
                    <span>{pharmacy.openingHours}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-200 dark:border-dark-border flex justify-end">
                  <Button variant="secondary" size="sm" leftIcon={<Navigation size={16} />}>
                    Itinéraire
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>

        {/* Map View */}
        <div className="w-full lg:w-2/3 h-[400px] lg:h-full rounded-2xl overflow-hidden border border-slate-200 dark:border-dark-border relative z-0">
          <MapContainer
            center={defaultCenter}
            zoom={12}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {pharmacies.map((pharmacy) => {
              // Ensure coordinates exist and are valid before trying to place a marker
              if (pharmacy.location?.coordinates && pharmacy.location.coordinates.length === 2) {
                const [lng, lat] = pharmacy.location.coordinates;
                // Basic validation for valid latitude (-90 to 90) and longitude (-180 to 180)
                if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
                  return (
                    <Marker key={pharmacy._id} position={[lat, lng]}>
                      <Popup>
                        <div className="font-sans">
                          <h4 className="font-bold text-sm mb-1">{pharmacy.pharmacyName}</h4>
                          <p className="text-xs text-slate-500 mb-2">{pharmacy.address}</p>
                          <p className="text-xs text-teal-600 font-medium">{pharmacy.phone}</p>
                        </div>
                      </Popup>
                    </Marker>
                  );
                }
              }
              return null; // Don't render marker if coordinates are invalid or missing
            })}
          </MapContainer>
        </div>
      </div>
    </div>
  );
};
