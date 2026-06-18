import React from 'react';
import { useTranslation } from 'react-i18next';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Activity, Users, Package, TrendingUp, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Card } from '../../components/ui/Card';

const data = [
  { name: 'Jan', reservations: 400, orders: 240 },
  { name: 'Fév', reservations: 300, orders: 139 },
  { name: 'Mar', reservations: 200, orders: 980 },
  { name: 'Avr', reservations: 278, orders: 390 },
  { name: 'Mai', reservations: 189, orders: 480 },
  { name: 'Jui', reservations: 239, orders: 380 },
  { name: 'Jui', reservations: 349, orders: 430 },
];

export const DashboardPage: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          {t('dashboard.welcome')}, <span className="text-teal-600 dark:text-teal-400">{user?.fullName}</span>
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Voici un aperçu de l'activité sur la plateforme aujourd'hui.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card tilt className="flex flex-col">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Réservations</p>
              <h3 className="text-3xl font-bold text-slate-900 dark:text-white mt-2">1,248</h3>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-xl">
              <Activity size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-emerald-500 font-medium flex items-center gap-1">
              <TrendingUp size={16} /> +12%
            </span>
            <span className="text-slate-500 ml-2">depuis le mois dernier</span>
          </div>
        </Card>

        <Card tilt className="flex flex-col">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Commandes en cours</p>
              <h3 className="text-3xl font-bold text-slate-900 dark:text-white mt-2">45</h3>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 rounded-xl">
              <Package size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-emerald-500 font-medium flex items-center gap-1">
              <TrendingUp size={16} /> +5%
            </span>
            <span className="text-slate-500 ml-2">depuis le mois dernier</span>
          </div>
        </Card>

        <Card tilt className="flex flex-col">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Nouveaux Utilisateurs</p>
              <h3 className="text-3xl font-bold text-slate-900 dark:text-white mt-2">312</h3>
            </div>
            <div className="p-3 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <Users size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-emerald-500 font-medium flex items-center gap-1">
              <TrendingUp size={16} /> +18%
            </span>
            <span className="text-slate-500 ml-2">depuis le mois dernier</span>
          </div>
        </Card>

        <Card tilt className="flex flex-col border-orange-200 dark:border-orange-500/30 bg-orange-50 dark:bg-orange-500/5">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-orange-600 dark:text-orange-400">Alerte Stock Faible</p>
              <h3 className="text-3xl font-bold text-orange-700 dark:text-orange-300 mt-2">12</h3>
            </div>
            <div className="p-3 bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 rounded-xl">
              <AlertTriangle size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-orange-600 dark:text-orange-400 font-medium">
              Produits nécessitant réapprovisionnement
            </span>
          </div>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Aperçu des Réservations</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRes" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0F766E" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#0F766E" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#8884d8" />
                <YAxis stroke="#8884d8" />
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#1E293B', borderRadius: '8px', border: 'none', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="reservations" stroke="#0F766E" strokeWidth={3} fillOpacity={1} fill="url(#colorRes)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Aperçu des Commandes</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" stroke="#8884d8" />
                <YAxis stroke="#8884d8" />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#1E293B', borderRadius: '8px', border: 'none', color: '#fff' }}
                  cursor={{fill: 'rgba(0,0,0,0.05)'}}
                />
                <Bar dataKey="orders" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};
