'use client';

// 1. Import 'use' from react
import { useState, useEffect, useRef, use } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useStore } from '@/store/useStore';
import { useRouter } from 'next/navigation';
import { Send, ArrowLeft, Loader2 } from 'lucide-react';

// 2. Update type definition to Promise
export default function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  // 3. Unwrap the params using 'use()'
  const { id } = use(params);
  const targetUserId = id;

  const { user } = useStore();
  const router = useRouter();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const getChatRoomId = (uid1: string, uid2: string) => {
    return [uid1, uid2].sort().join('_');
  };

  useEffect(() => {
    if (!user) return;

    const chatRoomId = getChatRoomId(user.uid, targetUserId);
    const messagesRef = collection(db, 'chats', chatRoomId, 'messages');
    const q = query(messagesRef, orderBy('createdAt', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      }));
      setMessages(msgs);
      setLoading(false);
      setTimeout(() => scrollRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    });

    return () => unsubscribe();
  }, [user, targetUserId]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user) return;

    const chatRoomId = getChatRoomId(user.uid, targetUserId);
    const textToSend = input;
    setInput(''); 

    try {
      await addDoc(collection(db, 'chats', chatRoomId, 'messages'), {
        text: textToSend,
        senderId: user.uid,
        senderName: user.displayName || 'User',
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error sending:", error);
    }
  };

  if (!user) return <div className="p-10 text-center">Please login...</div>;

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] max-w-4xl mx-auto p-4">
      <div className="glass-panel p-4 rounded-t-2xl flex items-center gap-4 border-b border-white/10">
        <button onClick={() => router.back()} className="p-2 hover:bg-white/10 rounded-full transition">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 className="font-bold text-lg">Chat Room</h2>
          <p className="text-xs text-gray-400 font-mono">ID: {targetUserId.slice(0,8)}...</p>
        </div>
      </div>

      <div className="flex-1 glass-panel rounded-b-none border-y-0 overflow-y-auto p-4 space-y-4 bg-black/20">
        {loading && <div className="flex justify-center"><Loader2 className="animate-spin text-indigo-500" /></div>}
        
        {messages.length === 0 && !loading && (
          <div className="text-center text-gray-500 mt-10">
            <p>No messages yet.</p>
            <p className="text-sm">Say hello to start the conversation!</p>
          </div>
        )}

        {messages.map((msg) => {
          const isMe = msg.senderId === user.uid;
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] p-3 rounded-2xl ${
                isMe 
                  ? 'bg-indigo-600 text-white rounded-tr-none' 
                  : 'bg-white/10 text-gray-200 rounded-tl-none border border-white/5'
              }`}>
                <p className="text-sm">{msg.text}</p>
                {msg.createdAt && (
                   <p className="text-[10px] opacity-50 mt-1 text-right">
                     {new Date(msg.createdAt?.toDate()).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                   </p>
                )}
              </div>
            </div>
          );
        })}
        <div ref={scrollRef} />
      </div>

      <form onSubmit={sendMessage} className="glass-panel p-3 rounded-b-2xl border-t border-white/10 flex gap-2">
        <input 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 glass-input p-3 rounded-xl focus:ring-2 focus:ring-indigo-500/50"
        />
        <button 
          type="submit" 
          disabled={!input.trim()}
          className="bg-indigo-600 p-3 rounded-xl hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          <Send size={20} />
        </button>
      </form>
    </div>
  );
}