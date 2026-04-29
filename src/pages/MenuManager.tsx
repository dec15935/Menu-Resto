import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useRestaurant } from '../hooks/useRestaurant';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, where, getDocs, addDoc, updateDoc, deleteDoc, doc, orderBy } from 'firebase/firestore';
import { Category, Dish } from '../types';
import { Button } from '../components/ui/button';
import { Plus, Trash2, Edit3, Tag, Image as ImageIcon, ChevronRight, X, LayoutDashboard, Utensils, ClipboardList, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function MenuManager() {
  const { user, logout } = useAuth();
  const { restaurant } = useRestaurant(user);
  const [categories, setCategories] = useState<Category[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [newCatName, setNewCatName] = useState('');
  const [isAddingDish, setIsAddingDish] = useState(false);
  const [selectedCatId, setSelectedCatId] = useState<string | null>(null);

  // Dish Form State
  const [dishForm, setDishForm] = useState({
    name: '',
    description: '',
    price: 0,
    discountedPrice: 0,
    isOnSale: false,
    isDishOfTheDay: false,
    categoryId: '',
    imageUrl: '',
    available: true
  });

  // Reset form and set default category when opening modal
  useEffect(() => {
    if (isAddingDish && selectedCatId) {
      setDishForm(prev => ({
        ...prev,
        categoryId: selectedCatId
      }));
    }
  }, [isAddingDish, selectedCatId]);

  useEffect(() => {
    if (restaurant) {
      fetchMenuData();
    }
  }, [restaurant]);

  async function fetchMenuData() {
    setIsLoading(true);
    try {
      // Fetch Categories
      const catQuery = query(collection(db, 'categories'), where('restaurantId', '==', restaurant?.id), orderBy('order', 'asc'));
      const catSnapshot = await getDocs(catQuery);
      const catList = catSnapshot.docs.map(d => ({ id: d.id, ...d.data() } as Category));
      setCategories(catList);

      // Fetch Dishes
      const dishQuery = query(collection(db, 'dishes'), where('restaurantId', '==', restaurant?.id));
      const dishSnapshot = await getDocs(dishQuery);
      const dishList = dishSnapshot.docs.map(d => ({ id: d.id, ...d.data() } as Dish));
      setDishes(dishList);
      
      if (catList.length > 0 && !selectedCatId) {
        setSelectedCatId(catList[0].id);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'menu-data');
    } finally {
      setIsLoading(false);
    }
  }

  const handleAddCategory = async () => {
    if (!newCatName || !restaurant) return;
    try {
      const data = {
        name: newCatName,
        restaurantId: restaurant.id,
        order: categories.length
      };
      const docRef = await addDoc(collection(db, 'categories'), data);
      setCategories([...categories, { id: docRef.id, ...data }]);
      setNewCatName('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'categories');
    }
  };

  const handleAddDish = async () => {
    if (!restaurant || !dishForm.name || !dishForm.categoryId) return;
    try {
      const data = {
        ...dishForm,
        restaurantId: restaurant.id,
        createdAt: new Date().toISOString()
      };
      const docRef = await addDoc(collection(db, 'dishes'), data);
      setDishes([...dishes, { id: docRef.id, ...data }]);
      setIsAddingDish(false);
      setDishForm({
        name: '',
        description: '',
        price: 0,
        discountedPrice: 0,
        isOnSale: false,
        isDishOfTheDay: false,
        categoryId: '',
        imageUrl: '',
        available: true
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'dishes');
    }
  };

  const handleDeleteDish = async (id: string) => {
    if (!confirm('Supprimer ce plat ?')) return;
    try {
      await deleteDoc(doc(db, 'dishes', id));
      setDishes(dishes.filter(d => d.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'dishes');
    }
  };

  const toggleAvailability = async (dish: Dish) => {
    try {
      await updateDoc(doc(db, 'dishes', dish.id), { available: !dish.available });
      setDishes(dishes.map(d => d.id === dish.id ? { ...d, available: !d.available } : d));
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'dishes');
    }
  };

  if (isLoading) return <div className="p-10 font-display text-2xl">Chargement du menu...</div>;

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
          <SidebarItem to="/dashboard/menu" icon={<Utensils size={18} />} label="Menu Digital" active />
          <SidebarItem to="/dashboard/orders" icon={<ClipboardList size={18} />} label="Commandes Directes" />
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

      {/* Main Content Area */}
      <main className="ml-64 flex-1 flex flex-col">
        {/* Header */}
        <header className="h-16 border-b bg-white flex items-center justify-between px-8 sticky top-0 z-10">
          <h1 className="text-xl font-bold text-slate-800">
            Gestion du Menu - <span className="text-primary-600 font-display">{restaurant?.name}</span>
          </h1>
          <div className="flex gap-3">
            <Button 
              size="sm" 
              onClick={() => setIsAddingDish(true)} 
              disabled={categories.length === 0}
              className="bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-lg shadow-md px-4 py-2 text-xs flex items-center gap-2"
            >
              <Plus size={16} /> Ajouter un Plat
            </Button>
          </div>
        </header>

        <div className="flex-1 p-8 grid grid-cols-12 gap-6">
          {/* Left: Categories (3 cols) */}
          <div className="col-span-3 space-y-4">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-4 border-b bg-slate-50/50">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Catégories</span>
              </div>
              <div className="p-2 space-y-1">
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCatId(cat.id)}
                    className={`flex items-center justify-between w-full px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      selectedCatId === cat.id 
                        ? 'bg-primary-50 text-primary-600 ring-1 ring-primary-100' 
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{cat.name}</span>
                    {selectedCatId === cat.id && <ChevronRight size={14} />}
                  </button>
                ))}
              </div>
              <div className="p-4 border-t border-slate-100 bg-slate-50/30">
                <input 
                  type="text" 
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Nouvelle catégorie..."
                  className="w-full text-xs bg-transparent border-none outline-none focus:ring-0 mb-2 placeholder:text-slate-400"
                />
                <button 
                  onClick={handleAddCategory}
                  className="text-[10px] font-bold text-primary-600 uppercase tracking-widest hover:text-primary-700 flex items-center gap-1"
                >
                  <Plus size={12} /> Ajouter
                </button>
              </div>
            </div>
          </div>

          {/* Right: Dishes Table (9 cols) */}
          <div className="col-span-9">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-4 border-b flex justify-between items-center bg-slate-50/50">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  {categories.find(c => c.id === selectedCatId)?.name || 'Sélectionnez une catégorie'}
                </span>
                <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase">
                  {dishes.filter(d => d.categoryId === selectedCatId).length} Plats
                </span>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[10px] text-slate-400 uppercase border-b bg-slate-50/30">
                      <th className="px-6 py-4 font-bold">Plat</th>
                      <th className="px-6 py-4 font-bold">Prix</th>
                      <th className="px-6 py-4 font-bold">Status</th>
                      <th className="px-6 py-4 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm divide-y divide-slate-100">
                    {dishes.filter(d => d.categoryId === selectedCatId).map(dish => (
                      <tr key={dish.id} className={`hover:bg-slate-50 transition-colors ${!dish.available && 'opacity-50 grayscale'}`}>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            {dish.imageUrl ? (
                              <img src={dish.imageUrl} alt={dish.name} className="w-10 h-10 rounded-lg object-cover bg-slate-100" />
                            ) : (
                              <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                                <Utensils size={16} />
                              </div>
                            )}
                            <div>
                              <p className="font-bold text-slate-800">{dish.name}</p>
                              <p className="text-[11px] text-slate-500 line-clamp-1">{dish.description}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {dish.isOnSale ? (
                            <div className="flex flex-col">
                              <span className="font-bold text-primary-600">{dish.discountedPrice}€</span>
                              <span className="text-[10px] text-slate-400 line-through">{dish.price}€</span>
                            </div>
                          ) : (
                            <span className="font-bold text-slate-700">{dish.price}€</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-1">
                            {dish.isOnSale && <span className="bg-orange-100 text-orange-600 px-2 py-0.5 rounded text-[10px] font-bold">PROMO</span>}
                            {dish.isDishOfTheDay && <span className="bg-indigo-600 text-white px-2 py-0.5 rounded text-[10px] font-bold uppercase">Jour</span>}
                            {!dish.available && <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded text-[10px] font-bold">OFF</span>}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2 text-slate-400">
                            <button onClick={() => toggleAvailability(dish)} className={`p-1.5 rounded-md transition-colors ${dish.available ? 'hover:bg-slate-100 hover:text-slate-600' : 'text-primary-600 hover:bg-primary-50'}`}>
                              <Edit3 size={14} />
                            </button>
                            <button onClick={() => handleDeleteDish(dish.id)} className="p-1.5 hover:bg-red-50 hover:text-red-600 rounded-md transition-colors">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {dishes.filter(d => d.categoryId === selectedCatId).length === 0 && (
                  <div className="p-12 text-center text-slate-400 italic text-sm">
                    Aucun plat dans cette catégorie.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Modal Re-design */}
      {isAddingDish && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-6">
          <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
            <div className="p-6 border-b bg-slate-50 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800 uppercase tracking-tight">Nouveau Plat</h2>
              <button onClick={() => setIsAddingDish(false)} className="text-slate-400 hover:text-slate-600 p-1"><X size={20} /></button>
            </div>
            
            <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 block">Catégorie du plat</label>
                  <select 
                    className="w-full p-2.5 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-primary-500 text-sm bg-white"
                    value={dishForm.categoryId}
                    onChange={e => setDishForm({...dishForm, categoryId: e.target.value})}
                  >
                    <option value="" disabled>Choisir une catégorie...</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 block">Nom du délice</label>
                  <input type="text" className="w-full p-2.5 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-primary-500 text-sm" value={dishForm.name} onChange={e => setDishForm({...dishForm, name: e.target.value})} />
                </div>
                <div className="col-span-2">
                   <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 block">Description courte</label>
                   <textarea className="w-full p-2.5 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-primary-500 text-sm h-20" value={dishForm.description} onChange={e => setDishForm({...dishForm, description: e.target.value})} />
                </div>
                <div>
                   <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 block">Prix Standard (€)</label>
                   <input type="number" className="w-full p-2.5 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-primary-500 text-sm" value={dishForm.price} onChange={e => setDishForm({...dishForm, price: parseFloat(e.target.value)})} />
                </div>
                <div>
                   <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 block">Prix Promo (€)</label>
                   <input type="number" className="w-full p-2.5 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-primary-500 text-sm" value={dishForm.discountedPrice} onChange={e => setDishForm({...dishForm, discountedPrice: parseFloat(e.target.value)})} disabled={!dishForm.isOnSale} />
                </div>
              </div>

              <div className="col-span-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 block">Photo du plat (URL)</label>
                <div className="flex gap-4 items-start">
                  <div className="flex-1">
                    <input 
                      type="text" 
                      placeholder="https://images.unsplash.com/..." 
                      className="w-full p-2.5 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-primary-500 text-sm" 
                      value={dishForm.imageUrl} 
                      onChange={e => setDishForm({...dishForm, imageUrl: e.target.value})} 
                    />
                    <p className="mt-1 text-[10px] text-slate-400 italic">Collez le lien d'une image pour illustrer votre plat.</p>
                  </div>
                  {dishForm.imageUrl && (
                    <div className="w-16 h-16 rounded-xl border border-slate-200 overflow-hidden bg-slate-100 flex-shrink-0">
                      <img src={dishForm.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                  {!dishForm.imageUrl && (
                    <div className="w-16 h-16 rounded-xl border border-dashed border-slate-300 flex items-center justify-center bg-slate-50 flex-shrink-0 text-slate-300">
                      <ImageIcon size={24} />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-primary-600" checked={dishForm.isOnSale} onChange={e => setDishForm({...dishForm, isOnSale: e.target.checked})} />
                  <span className="text-xs font-bold text-slate-600 group-hover:text-primary-600">Promotion</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-primary-600" checked={dishForm.isDishOfTheDay} onChange={e => setDishForm({...dishForm, isDishOfTheDay: e.target.checked})} />
                  <span className="text-xs font-bold text-slate-600 group-hover:text-primary-600">Plat du Jour</span>
                </label>
              </div>

              <Button className="w-full h-12 bg-primary-600 text-white font-bold rounded-lg shadow-lg shadow-primary-200" onClick={handleAddDish}>
                Enregistrer dans la Carte
              </Button>
            </div>
          </div>
        </div>
      )}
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
