import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, where, getDocs, addDoc, orderBy } from 'firebase/firestore';
import { Restaurant, Category, Dish, OrderItem } from '../types';
import { Button } from '../components/ui/button';
import { ShoppingCart, Plus, Minus, Utensils, Star, Info, Check, Clock, ChevronRight, Coffee, IceCream, Salad, Wine } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function PublicMenu() {
  const { slug } = useParams<{ slug: string }>();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  // Cart State
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [tableNumber, setTableNumber] = useState('');
  const [isOrdered, setIsOrdered] = useState(false);

  const getCategoryIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('plat') || n.includes('main')) return <Utensils size={22} />;
    if (n.includes('bois') || n.includes('drink') || n.includes('cocktail')) return <Wine size={22} />;
    if (n.includes('dessert') || n.includes('sucr')) return <IceCream size={22} />;
    if (n.includes('entrée') || n.includes('starter') || n.includes('salade')) return <Salad size={22} />;
    if (n.includes('caf')) return <Coffee size={22} />;
    return <Star size={22} />;
  };

  useEffect(() => {
    async function fetchMenu() {
      try {
        const q = query(collection(db, 'restaurants'), where('slug', '==', slug));
        const resSnapshot = await getDocs(q);
        if (resSnapshot.empty) {
          setIsLoading(false);
          return;
        }
        const resData = { id: resSnapshot.docs[0].id, ...resSnapshot.docs[0].data() } as Restaurant;
        setRestaurant(resData);

        const catQuery = query(collection(db, 'categories'), where('restaurantId', '==', resData.id), orderBy('order', 'asc'));
        const catSnapshot = await getDocs(catQuery);
        const catList = catSnapshot.docs.map(d => ({ id: d.id, ...d.data() } as Category));
        setCategories(catList);
        if (catList.length > 0) setActiveCategory(catList[0].id);

        const dishQuery = query(collection(db, 'dishes'), where('restaurantId', '==', resData.id), where('available', '==', true));
        const dishSnapshot = await getDocs(dishQuery);
        setDishes(dishSnapshot.docs.map(d => ({ id: d.id, ...d.data() } as Dish)));
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'public-menu');
      } finally {
        setIsLoading(false);
      }
    }
    fetchMenu();
  }, [slug]);

  const addToCart = (dish: Dish) => {
    const price = dish.isOnSale ? (dish.discountedPrice || dish.price) : dish.price;
    const existing = cart.find(item => item.dishId === dish.id);
    if (existing) {
      setCart(cart.map(item => item.dishId === dish.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { dishId: dish.id, name: dish.name, price, quantity: 1 }]);
    }
  };

  const removeFromCart = (dishId: string) => {
    const existing = cart.find(item => item.dishId === dishId);
    if (existing && existing.quantity > 1) {
      setCart(cart.map(item => item.dishId === dishId ? { ...item, quantity: item.quantity - 1 } : item));
    } else {
      setCart(cart.filter(item => item.dishId !== dishId));
    }
  };

  const totalCart = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  const handleCheckout = async () => {
    if (!restaurant || cart.length === 0 || !tableNumber) return;
    try {
      await addDoc(collection(db, 'orders'), {
        restaurantId: restaurant.id,
        items: cart,
        total: totalCart,
        status: 'pending',
        tableNumber,
        createdAt: new Date().toISOString()
      });
      setIsOrdered(true);
      setCart([]);
      setIsCartOpen(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'orders');
    }
  };

  if (isLoading) return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
      <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
    </div>
  );

  if (!restaurant) return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <h2 className="text-xl font-bold">Restaurant introuvable</h2>
    </div>
  );

  if (isOrdered) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
        <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="h-20 w-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6">
          <Check size={40} />
        </motion.div>
        <h1 className="text-2xl font-bold mb-4">Commande envoyée !</h1>
        <Button onClick={() => setIsOrdered(false)}>Commander à nouveau</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pb-32 font-sans text-slate-900">
      {/* Hero Banner Section */}
      <div className="relative h-64 w-full">
        <img 
          src="https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=2070&auto=format&fit=crop" 
          alt="Hero" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/20" />
      </div>

      {/* Restaurant Branding Area */}
      <div className="relative -mt-16 bg-white rounded-t-[40px] px-6 pt-16 pb-6 text-center shadow-sm border-t border-slate-100">
        {/* Stylized Logo Overlay */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 bg-white rounded-full p-2 shadow-xl border border-slate-100 flex items-center justify-center overflow-hidden z-10">
           <div className="w-full h-full bg-slate-900 flex items-center justify-center text-white font-serif text-4xl font-black italic shadow-inner">
              {restaurant.name.charAt(0)}
           </div>
        </div>

        <h1 className="font-serif text-3xl italic text-slate-800 tracking-tight">{restaurant.name}</h1>
        <p className="text-slate-400 text-[10px] uppercase tracking-[0.3em] mt-3 mb-8 font-bold">Restaurant • Bar • Gastronomie</p>

        {/* Category Icons Navigation */}
        <div className="flex gap-6 overflow-x-auto justify-center pb-4 scrollbar-hide px-4">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex flex-col items-center gap-2 min-w-[70px] transition-all ${
                activeCategory === cat.id ? 'text-primary-600' : 'text-slate-400 opacity-60'
              }`}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${activeCategory === cat.id ? 'bg-primary-50' : 'bg-slate-50'}`}>
                {getCategoryIcon(cat.name)}
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest">{cat.name}</span>
              {activeCategory === cat.id && <div className="w-1 h-1 bg-primary-600 rounded-full mt-1"></div>}
            </button>
          ))}
        </div>
      </div>

      {/* Dishes List Section */}
      <main className="px-6 container max-w-2xl mx-auto mt-8">
        {categories.map(cat => (
          <section key={cat.id} className={activeCategory === cat.id ? 'block' : 'hidden'}>
            <div className="flex flex-col items-center mb-10">
              <div className="flex items-center gap-3 mb-2">
                <div className="h-[1px] w-8 bg-slate-200" />
                <h2 className="font-serif text-3xl italic text-slate-800">{cat.name}</h2>
                <div className="h-[1px] w-8 bg-slate-200" />
              </div>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Sélection Gourmet</p>
            </div>

            <div className="space-y-4">
              {dishes.filter(d => d.categoryId === cat.id).map(dish => (
                <div key={dish.id} className="bg-white border-b border-slate-50 pb-6 flex items-center gap-5 group">
                  {/* Circular Image Left */}
                  <div className="w-20 h-20 rounded-full overflow-hidden flex-shrink-0 bg-slate-100 border border-slate-100 shadow-sm">
                    {dish.imageUrl ? (
                      <img src={dish.imageUrl} alt={dish.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300">
                        <Utensils size={24} />
                      </div>
                    )}
                  </div>

                  {/* Middle Content */}
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-800 text-[15px]">{dish.name}</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed line-clamp-2 italic font-medium">
                      {dish.description}
                    </p>
                    {/* Add to Cart Small Button */}
                    <button 
                      onClick={() => addToCart(dish)}
                      className="mt-3 flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.1em] text-white bg-slate-900 px-3 py-1.5 rounded-full hover:bg-primary-600 transition-all active:scale-95 shadow-md shadow-slate-200"
                    >
                      <ShoppingCart size={11} /> Ajouter au panier
                    </button>
                  </div>

                  {/* Price Right */}
                  <div className="text-right flex-shrink-0 min-w-[70px]">
                    <p className="font-bold text-slate-700 text-sm">
                      {dish.isOnSale ? dish.discountedPrice : dish.price} €
                    </p>
                    {dish.isOnSale && (
                      <p className="text-[9px] text-slate-300 line-through font-bold">{dish.price} €</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </main>

      {/* Panier Flottant */}
      <AnimatePresence>
        {cart.length > 0 && (
          <motion.div 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-6 left-6 right-6 z-50 max-w-md mx-auto"
          >
            <button 
              onClick={() => setIsCartOpen(true)}
              className="w-full bg-slate-900 text-white h-16 rounded-full shadow-2xl flex items-center justify-between px-8 border-4 border-white active:scale-95 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="bg-primary-600 w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black italic">{cart.reduce((a, b) => a + b.quantity, 0)}</div>
                <span className="text-[10px] font-black uppercase tracking-widest">Panier</span>
              </div>
              <span className="font-bold text-lg">{totalCart.toFixed(2)}€</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Checkout Sidebar/Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-md flex flex-col justify-end">
          <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} className="bg-white rounded-t-[40px] px-8 pt-12 pb-10 max-w-xl mx-auto w-full max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-serif text-3xl italic">Votre Panier</h2>
              <button onClick={() => setIsCartOpen(false)} className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center"><Minus size={18} /></button>
            </div>
            
            <div className="space-y-6 mb-10">
              {cart.map(item => (
                <div key={item.dishId} className="flex justify-between items-center group">
                  <div className="flex-1">
                    <p className="font-bold text-slate-800">{item.name}</p>
                    <p className="text-xs text-slate-400">{(item.price * item.quantity).toFixed(2)}€</p>
                  </div>
                  <div className="flex items-center gap-4 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
                    <button onClick={() => removeFromCart(item.dishId)}><Minus size={14} /></button>
                    <span className="font-black text-sm">{item.quantity}</span>
                    <button onClick={() => {
                        const dish = dishes.find(d => d.id === item.dishId);
                        if (dish) addToCart(dish);
                    }}><Plus size={14} /></button>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-6">
              <div className="bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-200">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block text-center">Numéro de Table</label>
                <input 
                  type="text" 
                  value={tableNumber}
                  onChange={e => setTableNumber(e.target.value)}
                  placeholder="EX: 12"
                  className="w-full bg-white border border-slate-200 p-4 rounded-xl outline-none text-3xl font-black text-center text-slate-800 placeholder:text-slate-100 uppercase"
                />
              </div>
              <Button disabled={!tableNumber} className="w-full h-16 text-lg font-black rounded-full bg-slate-900 border-4 border-slate-800" onClick={handleCheckout}>
                COMMANDER • {totalCart.toFixed(2)}€
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
