'use client';

import { useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { db } from '@/lib/firebase';
import { 
  collection, query, where, getDocs, updateDoc, 
  doc, addDoc, deleteDoc
} from 'firebase/firestore';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { 
  LayoutDashboard, Calendar, MessageSquare, Briefcase, 
  Plus, Trash2, CheckCircle, Clock, DollarSign, ArrowRight, Search, MapPin, Star, User
} from 'lucide-react';

const USER_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'browse', label: 'Find Services', icon: Search },
  { id: 'bookings', label: 'My Bookings', icon: Calendar },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
];

const PROVIDER_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'requests', label: 'Job Requests', icon: Calendar },
  { id: 'services', label: 'My Services', icon: Briefcase },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
];

export default function Dashboard() {
  const { user } = useStore();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (!user) router.push('/auth/login');
  }, [user, router]);

  if (!user) return null;

  const tabs = user.role === 'provider' ? PROVIDER_TABS : USER_TABS;

  return (
    <div className="container mx-auto px-4 py-6 min-h-screen flex flex-col md:flex-row gap-6">
      
      {/* SIDEBAR - UPDATED SIZING */}
      {/* Changed md:w-64 to md:w-80 for more width */}
      <aside className="w-full md:w-80 flex-shrink-0">
        <div className="glass-panel p-6 rounded-2xl sticky top-24 min-h-[80vh] flex flex-col">
          
          {/* User Profile Section */}
          <div className="flex items-center gap-4 mb-8 pb-6 border-b border-white/10">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center text-2xl font-bold text-white shadow-lg shrink-0">
              {user.displayName?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="overflow-hidden">
              <h2 className="font-bold truncate text-white text-lg">{user.displayName || 'User'}</h2>
              <p className="text-xs text-indigo-400 uppercase tracking-wider font-bold mt-1 bg-indigo-900/30 px-2 py-0.5 rounded-full w-fit">
                {user.role}
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-3 flex-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-4 px-5 py-4 rounded-xl transition-all duration-300 text-left ${
                  activeTab === tab.id 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20 translate-x-1' 
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <tab.icon size={20} />
                <span className="font-medium text-base">{tab.label}</span>
              </button>
            ))}
          </nav>

          {/* Bottom Info */}
          <div className="pt-6 mt-6 border-t border-white/10 text-center">
            <p className="text-xs text-gray-500">Sure Connect v1.0</p>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 min-w-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'overview' && <OverviewTab user={user} />}
            {activeTab === 'browse' && <BrowseServicesTab user={user} />} 
            {(activeTab === 'bookings' || activeTab === 'requests') && <BookingsTab user={user} />}
            {activeTab === 'services' && <ServicesTab user={user} />}
            {activeTab === 'messages' && <MessagesTab user={user} />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

// ------------------------------------------------------------------
// KEEP THE REST OF THE COMPONENTS THE SAME
// (Copy/Paste the tab components: OverviewTab, BrowseServicesTab, etc. from previous response)
// ------------------------------------------------------------------

// 1. OVERVIEW TAB
function OverviewTab({ user }: { user: any }) {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Dashboard Overview</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard icon={Clock} label="Status" value="Active" color="text-yellow-400" />
        <StatCard icon={CheckCircle} label="Completed" value="0 Jobs" color="text-green-400" />
        <StatCard icon={DollarSign} label="Wallet" value="$0.00" color="text-indigo-400" />
      </div>
      <div className="glass-panel p-8 rounded-2xl text-center py-16 border border-white/10">
        <h3 className="text-xl font-bold mb-2">Welcome back, {user.displayName}</h3>
        <p className="text-gray-400">Use the sidebar to manage your activities.</p>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: any) {
  return (
    <div className="glass-panel p-6 rounded-2xl flex items-center justify-between border border-white/5">
      <div>
        <p className="text-gray-400 text-sm font-medium">{label}</p>
        <h4 className="text-3xl font-bold mt-1">{value}</h4>
      </div>
      <div className={`p-3 rounded-xl bg-white/5 ${color}`}>
        <Icon size={24} />
      </div>
    </div>
  );
}

// 2. BROWSE SERVICES TAB
function BrowseServicesTab({ user }: { user: any }) {
  const queryClient = useQueryClient();
  const [bookingLoading, setBookingLoading] = useState<string | null>(null);

  const { data: services, isLoading } = useQuery({
    queryKey: ['all-services'],
    queryFn: async () => {
      const snapshot = await getDocs(collection(db, 'services'));
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }
  });

  const handleBook = async (service: any) => {
    if(!user) return toast.error("Please login first");
    setBookingLoading(service.id);

    try {
      const bookingData = {
        serviceId: service.id || 'unknown',
        serviceTitle: service.title || 'Untitled Service',
        providerId: service.providerId,
        providerName: service.providerName || 'Provider',
        userId: user.uid,
        userName: user.displayName || user.email?.split('@')[0] || 'Client',
        status: 'pending',
        price: Number(service.price) || 0,
        date: new Date().toISOString(),
        participants: [user.uid, service.providerId]
      };

      await addDoc(collection(db, 'bookings'), bookingData);

      toast.success("Booking Request Sent!");
      queryClient.invalidateQueries({ queryKey: ['bookings'] });

    } catch (error: any) {
      console.error(error);
      toast.error(`Booking Failed: ${error.message}`);
    } finally {
      setBookingLoading(null);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Find a Service</h1>
      <p className="text-gray-400">Browse highly rated professionals.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="text-gray-400">Loading services...</div>
        ) : services?.length === 0 ? (
          <div className="text-gray-400">No services available yet.</div>
        ) : services?.map((service: any) => (
          <div key={service.id} className="glass-panel p-5 rounded-2xl flex flex-col gap-4 group hover:border-indigo-500/50 transition duration-300">
            <div className="relative h-48 w-full rounded-xl overflow-hidden bg-gray-800">
               {/* eslint-disable-next-line @next/next/no-img-element */}
               <img src={service.image} alt={service.title} className="w-full h-full object-cover transition duration-500 group-hover:scale-110" />
               <div className="absolute top-3 right-3 bg-black/60 backdrop-blur px-3 py-1 rounded-full text-sm font-bold text-white border border-white/10">
                 ${service.price}/hr
               </div>
            </div>
            <div>
               <div className="flex justify-between items-start mb-2">
                 <h3 className="text-xl font-bold text-white leading-tight">{service.title}</h3>
                 <div className="flex items-center gap-1 text-yellow-400 text-sm font-bold bg-yellow-400/10 px-2 py-0.5 rounded">
                    <Star size={12} fill="currentColor" /> {service.rating || '5.0'}
                 </div>
               </div>
               <p className="text-gray-400 text-sm line-clamp-2 min-h-[40px]">{service.description || 'No description provided.'}</p>
               <div className="flex items-center gap-2 mt-4 text-sm text-indigo-300 bg-indigo-900/20 p-2 rounded-lg">
                  <div className="w-6 h-6 rounded-full bg-indigo-500 flex items-center justify-center text-xs text-white font-bold">
                    {service.providerName?.charAt(0).toUpperCase() || 'P'}
                  </div>
                  <span className="font-semibold">{service.providerName || 'Provider'}</span>
                  <span className="mx-1 text-gray-600">|</span>
                  <span className="flex items-center gap-1 text-gray-400 truncate">
                    <MapPin size={12} /> {service.location || 'Online'}
                  </span>
               </div>
            </div>
            <div className="mt-auto pt-4 border-t border-white/10 flex gap-3">
              <button 
                onClick={() => handleBook(service)}
                disabled={bookingLoading === service.id}
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-bold transition flex justify-center items-center gap-2 shadow-lg shadow-indigo-600/20"
              >
                {bookingLoading === service.id ? 'Processing...' : 'Book Now'}
              </button>
              <Link 
                href={`/chat/${service.providerId}`} 
                className="px-4 py-3 bg-white/5 hover:bg-white/20 rounded-xl font-bold text-white transition flex items-center justify-center border border-white/10"
              >
                <MessageSquare size={20} />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 3. BOOKINGS TAB
function BookingsTab({ user }: { user: any }) {
  const queryClient = useQueryClient();
  const isProvider = user.role === 'provider';

  const { data: bookings, isLoading } = useQuery({
    queryKey: ['bookings', user.uid],
    queryFn: async () => {
      const fieldToCheck = isProvider ? 'providerId' : 'userId';
      const q = query(collection(db, 'bookings'), where(fieldToCheck, '==', user.uid));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }
  });

  const updateStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, 'bookings', id), { status });
      toast.success(`Booking ${status}`);
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    } catch (e) {
      toast.error('Action failed');
    }
  };

  if (isLoading) return <div className="p-10 text-center">Loading bookings...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{isProvider ? 'Incoming Requests' : 'My Bookings'}</h1>
      <div className="space-y-4">
        {bookings?.length === 0 ? (
          <div className="glass-panel p-10 text-center text-gray-400">No bookings yet.</div>
        ) : (
          bookings?.map((booking: any) => (
            <div key={booking.id} className="glass-panel p-6 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 border border-white/5">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className={`px-3 py-1 text-xs font-bold uppercase rounded-full ${
                    booking.status === 'confirmed' ? 'bg-green-500/20 text-green-400' :
                    booking.status === 'rejected' ? 'bg-red-500/20 text-red-400' :
                    'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {booking.status}
                  </span>
                  <span className="text-gray-400 text-sm">{new Date(booking.date).toLocaleDateString()}</span>
                </div>
                <h3 className="font-bold text-lg">{booking.serviceTitle || 'Service Request'}</h3>
                <p className="text-sm text-gray-400 flex items-center gap-2 mt-1">
                  <User size={14} />
                  {isProvider ? `Client: ${booking.userName || 'Unknown'}` : `Provider: ${booking.providerName || 'Unknown'}`}
                </p>
              </div>

              <div className="flex items-center gap-3">
                {isProvider && booking.status === 'pending' && (
                  <>
                    <button onClick={() => updateStatus(booking.id, 'confirmed')} className="px-4 py-2 bg-green-600 hover:bg-green-500 rounded-lg text-sm font-bold transition">Accept</button>
                    <button onClick={() => updateStatus(booking.id, 'rejected')} className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-bold transition">Reject</button>
                  </>
                )}
                <Link 
                  href={`/chat/${isProvider ? booking.userId : booking.providerId}`} 
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-bold flex items-center gap-2 transition"
                >
                   <MessageSquare size={16} /> Chat
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// 4. SERVICES TAB
function ServicesTab({ user }: { user: any }) {
  const queryClient = useQueryClient();
  const [isAdding, setIsAdding] = useState(false);

  const { data: services, isLoading } = useQuery({
    queryKey: ['my-services', user.uid],
    queryFn: async () => {
      const q = query(collection(db, 'services'), where('providerId', '==', user.uid));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }
  });

  const handleDelete = async (id: string) => {
    if(!confirm("Delete this service?")) return;
    try {
        await deleteDoc(doc(db, 'services', id));
        toast.success("Service deleted");
        queryClient.invalidateQueries({ queryKey: ['my-services'] });
    } catch (e) { toast.error("Delete failed"); }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">My Services</h1>
        <button onClick={() => setIsAdding(!isAdding)} className="flex items-center gap-2 bg-indigo-600 px-4 py-2 rounded-lg font-bold hover:bg-indigo-500 transition shadow-lg shadow-indigo-600/20">
          <Plus size={18} /> Add New
        </button>
      </div>

      {isAdding && <AddServiceForm user={user} onClose={() => setIsAdding(false)} />}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {isLoading ? <div>Loading services...</div> : services?.map((service: any) => (
          <div key={service.id} className="glass-panel p-4 rounded-xl relative group hover:border-indigo-500/30 transition">
            <div className="h-40 w-full bg-black/20 rounded-lg mb-4 overflow-hidden relative">
               {/* eslint-disable-next-line @next/next/no-img-element */}
               <img src={service.image} alt={service.title} className="w-full h-full object-cover" />
            </div>
            <h3 className="text-xl font-bold">{service.title}</h3>
            <p className="text-indigo-400 font-bold text-lg">${service.price}/hr</p>
            <button onClick={() => handleDelete(service.id)} className="absolute top-4 right-4 p-2 bg-red-600 rounded-full opacity-0 group-hover:opacity-100 transition shadow-xl"><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

function AddServiceForm({ user, onClose }: any) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({ title: '', price: '', category: 'Home', description: '', image: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.price) return toast.error("Fill required fields");
    
    const providerName = user.displayName || user.email?.split('@')[0] || 'Provider';
    const finalImage = formData.image || `https://images.unsplash.com/photo-1581578731117-104f2a41272c?auto=format&fit=crop&w=600&q=80`;

    await addDoc(collection(db, 'services'), {
      ...formData,
      price: Number(formData.price),
      providerId: user.uid,
      providerName: providerName,
      rating: 5.0,
      image: finalImage,
      location: 'New York, USA',
      createdAt: new Date().toISOString()
    });

    toast.success("Service Created!");
    queryClient.invalidateQueries({ queryKey: ['my-services'] });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="glass-panel p-6 rounded-xl space-y-4 border border-indigo-500/30 shadow-2xl">
      <h3 className="font-bold text-lg">Create New Service</h3>
      <div className="grid md:grid-cols-2 gap-4">
        <input placeholder="Title" className="glass-input p-3 rounded-lg w-full" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
        <input placeholder="Price ($)" type="number" className="glass-input p-3 rounded-lg w-full" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
        <select className="glass-input p-3 rounded-lg w-full bg-gray-900" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
           <option>Home</option><option>Tech</option><option>Beauty</option><option>Education</option>
        </select>
        <input placeholder="Image URL (Optional)" className="glass-input p-3 rounded-lg w-full" value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} />
      </div>
      <textarea placeholder="Description" className="glass-input p-3 rounded-lg w-full h-24" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
      <div className="flex gap-4">
        <button type="submit" className="px-6 py-2 bg-indigo-600 rounded-lg font-bold hover:bg-indigo-500 transition">Publish</button>
        <button type="button" onClick={onClose} className="px-6 py-2 bg-white/10 rounded-lg hover:bg-white/20 transition">Cancel</button>
      </div>
    </form>
  );
}

// 5. MESSAGES TAB
function MessagesTab({ user }: { user: any }) {
  const { data: bookings } = useQuery({
    queryKey: ['bookings-chat', user.uid],
    queryFn: async () => {
      const fieldToCheck = user.role === 'provider' ? 'providerId' : 'userId';
      const q = query(collection(db, 'bookings'), where(fieldToCheck, '==', user.uid));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => doc.data());
    }
  });

  const contacts = bookings ? Array.from(new Set(bookings.map((b: any) => 
    user.role === 'provider' ? b.userId : b.providerId
  ))).map(id => ({ id })) : [];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Messages</h1>
      <div className="space-y-3">
        {contacts.length === 0 ? <div className="glass-panel p-8 text-center text-gray-400">No active chats. Book a service to start messaging.</div> : 
          contacts.map((contact: any, i) => (
            <Link key={i} href={`/chat/${contact.id}`}>
              <div className="glass-panel p-4 rounded-xl flex items-center gap-4 hover:bg-white/5 transition cursor-pointer border border-white/5 hover:border-indigo-500/30">
                <div className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center relative">
                    <MessageSquare size={20} />
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-900"></span>
                </div>
                <div>
                    <h4 className="font-bold">Contact ID: {contact.id.slice(0, 6)}...</h4>
                    <p className="text-xs text-indigo-400">Click to open chat</p>
                </div>
                <div className="ml-auto"><ArrowRight size={18} className="text-gray-500" /></div>
              </div>
            </Link>
          ))
        }
      </div>
    </div>
  );
}