'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Star, Shield, Zap, CheckCircle, Smartphone, Search, MessageSquare, CreditCard } from 'lucide-react';
import { Canvas } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sphere } from '@react-three/drei';
import { useRef } from 'react';

// --- 3D Component for Hero ---
function HeroShape() {
  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={2}>
      <Sphere args={[1, 100, 200]} scale={2.4}>
        <MeshDistortMaterial 
          color="#6366f1" 
          attach="material" 
          distort={0.4} 
          speed={2} 
          roughness={0.2} 
          metalness={0.8} 
        />
      </Sphere>
    </Float>
  );
}

// --- Main Page Component ---
export default function Home() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"]
  });
  
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);

  return (
    <div className="overflow-hidden" ref={ref}>
      
      {/* 1. HERO SECTION */}
      <section className="relative min-h-screen flex items-center pt-20 pb-20 overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-pink-600/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="container mx-auto px-4 grid lg:grid-cols-2 gap-12 items-center relative z-10">
          <motion.div 
            initial={{ opacity: 0, x: -50 }} 
            animate={{ opacity: 1, x: 0 }} 
            transition={{ duration: 0.8 }}
            className="space-y-8"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-900/30 border border-indigo-500/30 text-indigo-300 text-sm font-medium backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
              </span>
              The #1 Trusted Service Network
            </div>
            
            <h1 className="text-5xl md:text-7xl font-extrabold leading-tight tracking-tight">
              Your Sure <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 text-glow">
                Connection.
              </span>
            </h1>
            
            <p className="text-lg text-gray-400 max-w-lg leading-relaxed">
              Don't leave your home needs to chance. We instantly connect you with vetted, rated, and reliable professionals. Safe, fast, and guaranteed.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Link href="/services" className="group flex items-center gap-3 bg-white text-black px-8 py-4 rounded-full font-bold text-lg hover:scale-105 transition transform shadow-[0_0_20px_rgba(255,255,255,0.3)]">
                Find a Pro 
                <ArrowRight className="group-hover:translate-x-1 transition-transform" size={20} />
              </Link>
              <Link href="/auth/register" className="px-8 py-4 rounded-full font-bold border border-white/20 hover:bg-white/10 backdrop-blur-sm transition text-lg">
                Join as Provider
              </Link>
            </div>

            <div className="flex items-center gap-4 pt-4">
              <div className="flex -space-x-4">
                {[1,2,3,4].map(i => (
                  <div key={i} className="w-10 h-10 rounded-full border-2 border-black bg-gray-700 overflow-hidden">
                    <Image 
                      src={`https://i.pravatar.cc/100?img=${i + 10}`} 
                      width={40} 
                      height={40} 
                      alt="User" 
                    />
                  </div>
                ))}
              </div>
              <div className="text-sm">
                <div className="flex text-yellow-400 gap-0.5">
                  <Star size={14} fill="currentColor" />
                  <Star size={14} fill="currentColor" />
                  <Star size={14} fill="currentColor" />
                  <Star size={14} fill="currentColor" />
                  <Star size={14} fill="currentColor" />
                </div>
                <p className="text-gray-400"><span className="font-bold text-white">10k+</span> connections made</p>
              </div>
            </div>
          </motion.div>

          {/* 3D Element */}
          <div className="h-[500px] w-full hidden lg:block relative">
             <Canvas>
               <ambientLight intensity={0.5} />
               <directionalLight position={[10, 10, 5]} intensity={1} />
               <HeroShape />
             </Canvas>
          </div>
        </div>
      </section>

      {/* 2. TRUST METRICS (Glass Strip) */}
      <section className="py-10 border-y border-white/5 bg-black/20 backdrop-blur-sm">
        <div className="container mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
           {[
             { label: "Verified Pros", value: "5,000+" },
             { label: "Happy Clients", value: "98%" },
             { label: "Services", value: "150+" },
             { label: "Support", value: "24/7" },
           ].map((stat, i) => (
             <div key={i}>
               <h3 className="text-3xl font-bold text-white mb-1">{stat.value}</h3>
               <p className="text-indigo-300 text-sm font-medium uppercase tracking-wider">{stat.label}</p>
             </div>
           ))}
        </div>
      </section>

      {/* 3. APP MOCKUP & FEATURES */}
      <section className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            
            {/* Phone Mockup (CSS Only) */}
            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="relative mx-auto lg:mx-0"
            >
              <div className="relative w-[300px] h-[600px] bg-black rounded-[3rem] border-[8px] border-gray-800 shadow-2xl overflow-hidden z-10">
                {/* Dynamic Island */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 h-7 w-32 bg-black rounded-b-3xl z-20"></div>
                {/* Screen Content */}
                <div className="relative w-full h-full bg-gray-900">
                  <Image 
                    src="https://images.unsplash.com/photo-1556761175-5973dc0f32e7?q=80&w=1000&auto=format&fit=crop" 
                    alt="App Screen"
                    fill
                    className="object-cover opacity-80"
                  />
                  {/* UI Overlay on Phone */}
                  <div className="absolute bottom-0 w-full p-6 bg-gradient-to-t from-black via-black/80 to-transparent">
                    <div className="glass-panel p-4 rounded-xl border border-white/10 mb-4">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-black font-bold">✓</div>
                        <div className="text-sm font-bold">Booking Confirmed</div>
                      </div>
                      <p className="text-xs text-gray-300">Your cleaner, Sarah, will arrive tomorrow at 10:00 AM.</p>
                    </div>
                    <div className="w-full h-12 bg-indigo-600 rounded-full flex items-center justify-center font-bold">View Details</div>
                  </div>
                </div>
              </div>
              {/* Decorative blobs behind phone */}
              <div className="absolute top-10 -left-10 w-72 h-72 bg-indigo-500/30 rounded-full blur-[80px] -z-10"></div>
              <div className="absolute bottom-10 -right-10 w-72 h-72 bg-purple-500/30 rounded-full blur-[80px] -z-10"></div>
            </motion.div>

            {/* Content */}
            <div className="space-y-8">
              <h2 className="text-4xl font-bold">Experience the <span className="text-indigo-400">Sure Connect</span> Difference.</h2>
              <p className="text-gray-400 text-lg">
                We've stripped away the complexity of hiring. No more endless phone calls or haggling over prices.
              </p>
              
              <div className="space-y-6">
                {[
                  { icon: Shield, title: "Verified Trust", desc: "Every provider undergoes a strict background check and skill assessment." },
                  { icon: Zap, title: "Instant Matching", desc: "Our algorithm finds the perfect pro for your specific needs in seconds." },
                  { icon: CreditCard, title: "Secure Payments", desc: "Funds are held in escrow and released only when you're satisfied." },
                ].map((feature, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex gap-4 items-start"
                  >
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-indigo-400">
                      <feature.icon size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold mb-1">{feature.title}</h3>
                      <p className="text-gray-400">{feature.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 4. POPULAR CATEGORIES */}
      <section className="py-20 bg-black/20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Popular Services</h2>
            <p className="text-gray-400">Whatever you need, we've got a pro for that.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: "Home Cleaning", img: "https://images.unsplash.com/photo-1581578731117-104f2a41272c?auto=format&fit=crop&w=600&q=80" },
              { title: "Plumbing", img: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=600&q=80" },
              { title: "Beauty & Wellness", img: "https://images.unsplash.com/photo-1560750588-73207b1ef5b8?auto=format&fit=crop&w=600&q=80" },
              { title: "Tech Support", img: "https://images.unsplash.com/photo-1597733336794-12d05021d510?auto=format&fit=crop&w=600&q=80" },
            ].map((cat, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -10 }}
                className="group relative h-64 rounded-2xl overflow-hidden cursor-pointer"
              >
                <Image 
                  src={cat.img} 
                  alt={cat.title} 
                  fill 
                  className="object-cover transition duration-500 group-hover:scale-110" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                <div className="absolute bottom-0 p-6 w-full">
                  <h3 className="text-xl font-bold group-hover:text-indigo-300 transition">{cat.title}</h3>
                  <div className="h-1 w-0 bg-indigo-500 group-hover:w-full transition-all duration-300 mt-2" />
                </div>
              </motion.div>
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Link href="/services" className="inline-flex items-center gap-2 text-indigo-400 hover:text-indigo-300 font-medium">
              View all categories <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-16">Simple. Fast. Done.</h2>
          
          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connecting Line (Desktop) */}
            <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent border-t border-dashed border-white/20 z-0" />

            {[
              { step: "01", icon: Search, title: "Search", desc: "Browse our list of services or post your specific requirement." },
              { step: "02", icon: MessageSquare, title: "Connect", desc: "Chat with providers, view profiles, and agree on a price." },
              { step: "03", icon: CheckCircle, title: "Relax", desc: "Get the job done. Payment is released only when you're happy." },
            ].map((item, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.2 }}
                className="relative z-10 flex flex-col items-center text-center"
              >
                <div className="w-24 h-24 rounded-2xl bg-gray-900 border border-white/10 flex items-center justify-center mb-6 shadow-lg shadow-indigo-500/10 group hover:border-indigo-500/50 transition duration-300">
                  <item.icon className="text-indigo-400 group-hover:scale-110 transition" size={32} />
                </div>
                <div className="text-6xl font-bold text-white/5 absolute top-0 -z-10 select-none">{item.step}</div>
                <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                <p className="text-gray-400 px-4">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. CTA FOOTER */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-indigo-900/20"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/20 to-pink-600/20 blur-3xl"></div>
        
        <div className="container mx-auto px-4 relative z-10 text-center">
          <div className="glass-panel max-w-4xl mx-auto p-12 rounded-3xl border border-white/10">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Ready to simplify your life?</h2>
            <p className="text-lg text-gray-300 mb-8 max-w-2xl mx-auto">
              Join thousands of satisfied users who trust Sure Connect for their daily needs. Sign up today and get your first service booked in minutes.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link href="/auth/register" className="px-10 py-4 bg-white text-black rounded-full font-bold hover:scale-105 transition shadow-xl shadow-white/10">
                Get Started Now
              </Link>
              <Link href="/services" className="px-10 py-4 bg-transparent border border-white/20 rounded-full font-bold hover:bg-white/5 transition">
                Explore Services
              </Link>
            </div>
          </div>
        </div>
      </section>
      
      {/* Simple Footer */}
      <footer className="py-8 border-t border-white/5 text-center text-gray-500 text-sm">
        <p>© {new Date().getFullYear()} Sure Connect Services. All rights reserved.</p>
      </footer>

    </div>
  );
}