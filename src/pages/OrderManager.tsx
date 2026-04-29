import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useRestaurant } from '../hooks/useRestaurant';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, where, onSnapshot, updateDoc, doc, orderBy } from 'firebase/firestore';
import { Order } from '../types';
import { Button } from '../components/ui/button';
import { Clock, CheckCircle, XCircle, LayoutDashboard, Utensils, ClipboardList, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function OrderManager() {
  const { user, logout } = useAuth();
  const { restaurant } = useRestaurant(user);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (restaurant) {
      const q = query(
        collection(db, 'orders'), 
        where('restaurantId', '==', restaurant.id),
        orderBy('createdAt', 'desc')
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const orderList = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Order));
        setOrders(orderList);
        setIsLoading(false);
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      });

      return () => unsubscribe();
    }
  }, [restaurant]);

  const updateStatus = async (orderId: string, status: Order['status']) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'orders');
    }
  };

  if (isLoading) return <div className="p-10 font-display text-2xl text-center mt-20">Chargement des commandes...</div>;

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar Navigation */}
      <aside className="fixed h-full w-64 bg-slate-900 flex flex-col pt-8">
        <div className="p-6 flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center text-white font-bold font-display">M</div>
          <span className="text-white font-semibold text-lg tracking-tight">Resto Menu Pro</span>
        </div>
        
        <nav className="flex-1 px-4 space-y-2">
          <SidebarItem to="/dashboard" icon={<LayoutDashboard size={18} />} label="Tableau de Bord" />
          <SidebarItem to="/dashboard/menu" icon={<Utensils size={18} />} label="Menu Digital" />
          <SidebarItem to="/dashboard/orders" icon={<ClipboardList size={18} />} label="Commandes Directes" active />
          <div className="pt-4 mt-4 border-t border-slate-800">
            <Link 
              to={`/menu/${restaurant?.slug}`} 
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

      {/* Main Area */}
      <main className="ml-64 flex-1 flex flex-col">
        <header className="h-16 border-b bg-white flex items-center justify-between px-8 sticky top-0 z-10">
          <h1 className="text-xl font-bold text-slate-800">
            Suivi des Commandes - <span className="text-primary-600 font-display">{restaurant?.name}</span>
          </h1>
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
               {[1,2,3].map(i => <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-slate-200" />)}
            </div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Cuisiniers en ligne</span>
          </div>
        </header>

        <div className="flex-1 p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {orders.length === 0 ? (
              <div className="col-span-full py-32 text-center">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                  <ClipboardList size={32} />
                </div>
                <h3 className="text-slate-800 font-bold">Silence en cuisine...</h3>
                <p className="text-sm text-slate-400 mt-1">Les nouvelles commandes s'afficheront ici en temps réel.</p>
              </div>
            ) : (
              orders.map(order => (
                <div key={order.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col transition-all hover:shadow-md">
                  <div className="p-4 border-b flex items-center justify-between bg-slate-50/50">
                    <div>
                      <span className="bg-slate-800 text-white px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest">TABLE {order.tableNumber}</span>
                      <p className="text-[10px] text-slate-400 font-bold uppercase mt-1 tracking-tight">
                        <Clock size={10} className="inline mr-1" />
                        {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest ${
                      order.status === 'pending' ? 'bg-orange-100 text-orange-600' :
                      order.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-600'
                    }`}>
                      {order.status === 'pending' ? 'En Attente' : order.status === 'completed' ? 'Traité' : 'Annulé'}
                    </div>
                  </div>

                  <div className="p-6 flex-1 space-y-4">
                    <div className="space-y-3">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-sm">
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 flex items-center justify-center bg-slate-100 rounded text-[10px] font-bold text-slate-600">{item.quantity}</span>
                            <span className="font-semibold text-slate-700">{item.name}</span>
                          </div>
                          <span className="text-slate-400 font-medium font-mono text-xs">{(item.price * item.quantity).toFixed(2)}€</span>
                        </div>
                      ))}
                    </div>
                    <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Commande</span>
                      <span className="font-bold text-lg text-slate-800 tracking-tight">{order.total.toFixed(2)}€</span>
                    </div>
                  </div>

                  {order.status === 'pending' && (
                    <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-2">
                      <button 
                        onClick={() => updateStatus(order.id, 'completed')}
                        className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg font-bold text-xs hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
                      >
                        <CheckCircle size={14} /> VALIDER
                      </button>
                      <button 
                        onClick={() => updateStatus(order.id, 'cancelled')}
                        className="px-3 py-2.5 bg-white border border-slate-200 text-rose-500 rounded-lg hover:bg-rose-50 transition-colors"
                      >
                        <XCircle size={14} />
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </main>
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
