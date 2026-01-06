'use client';
import { useState } from 'react';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useStore } from '@/store/useStore';
import toast from 'react-hot-toast';

// This page DOES accept params because it is inside the [id] folder
export default function Providers({ params }: { params: { id: string } }) {
  const { user } = useStore();
  const [loading, setLoading] = useState(false);

  const handleBook = async () => {
    // Logic here...
    if (!user) return toast.error('Please login first');
    setLoading(true);
    try {
      await addDoc(collection(db, 'bookings'), {
        providerId: params.id,
        userId: user.uid,
        status: 'pending',
        date: new Date().toISOString(),
      });
      toast.success('Booking request sent!');
    } catch (e) {
      toast.error('Error booking service');
    }
    setLoading(false);
  };

  return (
    <div className="container mx-auto px-4 py-10 grid md:grid-cols-3 gap-8">
       {/* Content using params.id */}
       <div className="md:col-span-2 glass-panel p-8 rounded-2xl">
          <h1>Provider ID: {params.id}</h1> 
          {/* Rest of your UI */}
       </div>
    </div>
  );
}