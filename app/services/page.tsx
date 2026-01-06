'use client';
import { useQuery } from '@tanstack/react-query';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';

const fetchServices = async () => {
  const snapshot = await getDocs(collection(db, 'services'));
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
};

export default function ServicesPage() {
  // Use dummy data if DB is empty for visual demo
  const { data } = useQuery({ queryKey: ['services'], queryFn: fetchServices });
  
  const services = data?.length ? data : [
    { id: '1', title: 'Cyberpunk Interior Design', price: 120, image: 'https://images.unsplash.com/photo-1550071809-350296812490?w=800&q=80', category: 'Home' },
    { id: '2', title: 'Neon Portrait Photography', price: 200, image: 'https://images.unsplash.com/photo-1535385793343-27dff1413c5a?w=800&q=80', category: 'Art' },
    { id: '3', title: 'Drone Repair Specialist', price: 85, image: 'https://images.unsplash.com/photo-1527977966376-1c8408f9f108?w=800&q=80', category: 'Tech' },
  ];

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="flex justify-between items-end mb-10">
        <div>
          <h1 className="text-4xl font-bold mb-2">Browse Services</h1>
          <p className="text-gray-400">Find the perfect match for your needs.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {services.map((s: any) => (
          <Link href={`/services/${s.id}`} key={s.id}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.03, rotateX: 5, rotateY: 5, z: 50 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="glass-panel rounded-xl overflow-hidden cursor-pointer group h-full"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div className="relative h-56 w-full overflow-hidden">
                <Image src={s.image} alt={s.title} fill className="object-cover transition duration-500 group-hover:scale-110" />
                <div className="absolute top-4 right-4 bg-black/60 backdrop-blur px-3 py-1 rounded-full text-sm font-bold">
                  ${s.price}/hr
                </div>
              </div>
              <div className="p-6">
                <span className="text-xs text-indigo-400 font-mono uppercase">{s.category}</span>
                <h3 className="text-xl font-bold mt-1 mb-2 group-hover:text-indigo-300 transition">{s.title}</h3>
              </div>
            </motion.div>
          </Link>
        ))}
      </div>
    </div>
  );
}