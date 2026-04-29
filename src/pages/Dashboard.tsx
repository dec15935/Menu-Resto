import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useRestaurant } from '../hooks/useRestaurant';
import { Button } from '../components/ui/button';
import { QrCode as QrIcon, LayoutDashboard, Utensils, ClipboardList, LogOut, ChevronRight, Plus } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Link, useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { restaurant, loading, createRestaurant } = useRestaurant(user);
  const [newRestoName, setNewRestoName] = useState('');
  const navigate = useNavigate();

  if (loading) return <div className="flex h-screen items-center justify-center font-display text-2xl">Chargement...</div>;

  if (!restaurant) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-6">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
          <h1 className="mb-2 font-display text-2xl font-bold">Bienvenue !</h1>
          <p className="mb-6 text-neutral-600">Commençons par créer votre restaurant.</p>
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium">Nom du restaurant</label>
              <input 
                type="text" 
                value={newRestoName}
                onChange={(e) => setNewRestoName(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 px-4 py-3 outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Ex: Le Petit Bistro"
              />
            </div>
            <Button 
              className="w-full py-6 text-lg" 
              onClick={() => createRestaurant(newRestoName)}
              disabled={!newRestoName}
            >
              Créer mon restaurant
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const publicMenuUrl = `${window.location.origin}/menu/${restaurant.slug}`;

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar Navigation */}
      <aside className="fixed h-full w-64 bg-slate-900 flex flex-col pt-8">
        <div className="p-6 flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center text-white font-bold font-display">M</div>
          <span className="text-white font-semibold text-lg tracking-tight">Resto Menu Pro</span>
        </div>
        
        <nav className="flex-1 px-4 space-y-2">
          <SidebarItem to="/dashboard" icon={<LayoutDashboard size={18} />} label="Tableau de Bord" active />
          <SidebarItem to="/dashboard/menu" icon={<Utensils size={18} />} label="Menu Digital" />
          <SidebarItem to="/dashboard/orders" icon={<ClipboardList size={18} />} label="Commandes Directes" />
          <div className="pt-4 mt-4 border-t border-slate-800">
            <Link 
              to={`/menu/${restaurant.slug}`} 
              target="_blank"
              className="flex items-center gap-3 px-4 py-2 rounded-md text-sm font-medium text-primary-400 hover:bg-primary-500/10 hover:text-primary-300 transition-colors"
            >
              <Utensils size={18} />
              <span>Aperçu Menu Client</span>
            </Link>
          </div>
        </nav>

        <div className="p-6 mt-auto space-y-4">
          <div className="bg-slate-800 rounded-xl p-4">
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Plan Actuel</p>
            <p className="text-white text-sm mt-1">Premium Restaurant</p>
          </div>
          <button 
            onClick={logout}
            className="flex w-full items-center gap-3 px-4 py-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors rounded-md text-sm font-medium"
          >
            <LogOut size={18} />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="ml-64 flex-1 flex flex-col">
        {/* Header */}
        <header className="h-16 border-b bg-white flex items-center justify-between px-8 sticky top-0 z-10">
          <h1 className="text-xl font-bold text-slate-800">
            Gestion du Menu - <span className="text-primary-600 font-display">{restaurant.name}</span>
          </h1>
          <div className="flex gap-3">
            <Link to="/dashboard/menu">
              <Button size="sm" className="bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-lg shadow-md px-4 py-2 text-xs flex items-center gap-2">
                <Plus size={16} /> Ajouter un Plat
              </Button>
            </Link>
          </div>
        </header>

        {/* Content Grid */}
        <div className="flex-1 p-8 grid grid-cols-12 gap-6">
          {/* Left: Stats & Info (8 cols) */}
          <div className="col-span-8 space-y-6">
            <div className="grid grid-cols-3 gap-4">
              <StatCard label="Commandes du Jour" value="42" />
              <StatCard label="Panier Moyen" value="31.50€" />
              <StatCard label="Popularité QR" value="+14%" color="text-emerald-600" />
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200">
              <div className="p-4 border-b flex justify-between items-center bg-slate-50/50 rounded-t-xl">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Informations Établissement</span>
              </div>
              <div className="p-8 space-y-6">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Nom du restaurant</label>
                  <p className="text-lg font-bold text-slate-700 tracking-tight">{restaurant.name}</p>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">URL de votre Menu Digital</label>
                  <code className="text-sm bg-slate-50 text-primary-600 px-3 py-2 rounded-lg border border-slate-100 block truncate">{publicMenuUrl}</code>
                  <p className="mt-2 text-xs text-slate-400 italic">Partagez ce lien ou utilisez le QR code à droite.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: QR Code (4 cols) */}
          <div className="col-span-4 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden text-center">
              <div className="bg-slate-800 p-4">
                <h3 className="text-white font-bold text-xs uppercase tracking-widest">Accès Client Direct</h3>
              </div>
              <div className="p-8 flex flex-col items-center gap-6">
                <div className="p-4 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 shadow-inner">
                  <QRCodeSVG value={publicMenuUrl} size={160} />
                </div>
                <p className="text-[11px] text-slate-500 px-4 italic leading-relaxed">
                  Flashez pour tester le menu interactif et le processus de commande table.
                </p>
                <Button className="w-full h-10 bg-slate-100 text-slate-800 font-bold rounded text-xs hover:bg-slate-200 uppercase tracking-widest border border-slate-200" onClick={() => window.print()}>
                  Imprimer QR Code
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ label, value, color = "text-slate-800" }: { label: string, value: string, color?: string }) {
  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
      <p className={`text-2xl font-bold mt-1 tracking-tight ${color}`}>{value}</p>
    </div>
  );
}

function SidebarItem({ to, icon, label, active = false }: { to: string, icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <Link 
      to={to} 
      className={`flex items-center gap-3 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
        active 
          ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/20' 
          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
      }`}
    >
      <span className={active ? 'text-white' : 'text-slate-500'}>{icon}</span>
      <span>{label}</span>
    </Link>
  );
}
