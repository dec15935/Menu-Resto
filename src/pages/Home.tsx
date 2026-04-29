import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { useRestaurant } from '../hooks/useRestaurant';
import { useNavigate } from 'react-router-dom';
import { UtensilsCrossed, ArrowRight, ShieldCheck, Zap, QrCode } from 'lucide-react';
import { Button } from '../components/ui/button';
import { motion } from 'motion/react';

export default function Home() {
  const { user, login } = useAuth();
  const { restaurant, loading } = useRestaurant(user);
  const navigate = useNavigate();

  const handleGetStarted = async () => {
    if (!user) {
      await login();
    } else {
      navigate('/dashboard');
    }
  };

  if (user && !loading && restaurant) {
    navigate('/dashboard');
  }

  return (
    <div className="flex flex-col items-center">
      {/* Navigation */}
      <nav className="w-full bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-neutral-100">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 font-display text-2xl font-bold text-primary-600">
            <UtensilsCrossed className="h-8 w-8" />
            Resto Menu Pro
          </div>
          <div className="flex items-center gap-6">
            <Button variant="ghost" className="hidden md:flex font-medium" onClick={login}>Se connecter</Button>
            <Button className="rounded-xl px-6 h-11 font-bold shadow-lg shadow-primary-200" onClick={handleGetStarted}>Gérer mon menu</Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative w-full overflow-hidden bg-white py-20 lg:py-32">
        <div className="container mx-auto px-6">
          <div className="flex flex-col items-center text-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-100 text-primary-600"
            >
              <UtensilsCrossed className="h-8 w-8" />
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="max-w-3xl font-display text-5xl font-bold tracking-tight text-neutral-900 md:text-7xl"
            >
              Votre menu restaurant <span className="text-primary-600">dynamique en ligne</span>.
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-6 max-w-2xl text-lg text-neutral-600 md:text-xl"
            >
              Gérez vos plats, créez des promotions et permettez à vos clients de commander directement depuis leur table via un QR Code.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-10 flex flex-col gap-4 sm:flex-row"
            >
              <Button size="lg" onClick={handleGetStarted} className="h-14 px-8 text-lg">
                Commencer gratuitement
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg">
                Voir une démo
              </Button>
            </motion.div>
          </div>
        </div>
        
        {/* Background Decorative Circles */}
        <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-primary-50/50 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-blue-50/50 blur-3xl" />
      </section>

      {/* Features Section */}
      <section className="bg-neutral-50 py-20 lg:py-32">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
            <FeatureCard 
              icon={<QrCode className="h-6 w-6" />}
              title="QR Code Unique"
              description="Générez instantanément un QR code pour chaque table ou pour votre restaurant."
            />
            <FeatureCard 
              icon={<Zap className="h-6 w-6" />}
              title="Gestion Temps Réel"
              description="Modifiez vos prix, ajoutez des plats du jour et voyez les changements en direct."
            />
            <FeatureCard 
              icon={<ShieldCheck className="h-6 w-6" />}
              title="Commandes simplifiées"
              description="Réduisez le temps d'attente. Les clients commandent, vous recevez en cuisine."
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="flex flex-col items-start rounded-3xl bg-white p-8 shadow-sm transition-shadow hover:shadow-md">
      <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
        {icon}
      </div>
      <h3 className="mb-3 font-display text-xl font-bold">{title}</h3>
      <p className="text-neutral-600">{description}</p>
    </div>
  );
}
