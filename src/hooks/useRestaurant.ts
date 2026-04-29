import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Restaurant } from '../types';
import { User } from 'firebase/auth';

export function useRestaurant(user: User | null) {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRestaurant() {
      if (!user) {
        setRestaurant(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const q = query(collection(db, 'restaurants'), where('ownerId', '==', user.uid));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
          const doc = querySnapshot.docs[0];
          setRestaurant({ id: doc.id, ...doc.data() } as Restaurant);
        } else {
          setRestaurant(null);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'restaurants');
      } finally {
        setLoading(false);
      }
    }

    fetchRestaurant();
  }, [user]);

  const createRestaurant = async (name: string) => {
    if (!user) return;
    const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '-');
    const newRestaurant = {
      name,
      ownerId: user.uid,
      ownerEmail: user.email || '',
      slug,
      createdAt: new Date().toISOString(),
    };

    try {
      const docRef = await addDoc(collection(db, 'restaurants'), newRestaurant);
      setRestaurant({ id: docRef.id, ...newRestaurant });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'restaurants');
    }
  };

  return { restaurant, loading, createRestaurant };
}
