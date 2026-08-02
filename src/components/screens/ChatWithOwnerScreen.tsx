import React, { useState, useEffect } from 'react';
import { ScreenId, TransitionType } from '../../types';
import {
  fetchItemMessages,
  sendChatMessage,
  subscribeToItemChats,
  ChatMessage,
} from '../../services/chatService';

interface ChatWithOwnerScreenProps {
  onNavigate: (screen: ScreenId, transition?: TransitionType) => void;
}

export const ChatWithOwnerScreen: React.FC<ChatWithOwnerScreenProps> = ({ onNavigate }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [safetyBannerOpen, setSafetyBannerOpen] = useState(true);
  const [loading, setLoading] = useState(true);

  const currentUserEmail = localStorage.getItem('user_profile_email') || 'student@university.edu.pk';
  const currentUserName = localStorage.getItem('user_profile_name') || 'Student User';
  const activeItemId = 'general-chat'; // Or item ID if passed

  // Load existing messages & subscribe to realtime new messages
  useEffect(() => {
    let unsubscribe: () => void = () => {};

    const loadChats = async () => {
      setLoading(true);
      const existing = await fetchItemMessages(activeItemId);
      setMessages(existing);
      setLoading(false);

      unsubscribe = subscribeToItemChats(activeItemId, (newMsg) => {
        setMessages((prev) => {
          if (prev.some((m) => m.id === newMsg.id)) return prev;
          return [...prev, newMsg];
        });
      });
    };

    loadChats();

    return () => {
      unsubscribe();
    };
  }, [activeItemId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const textToSend = inputText.trim();
    setInputText('');

    // Optimistic local add
    const tempMsg: ChatMessage = {
      id: `temp-${Date.now()}`,
      item_id: activeItemId,
      sender_email: currentUserEmail,
      sender_name: currentUserName,
      message: textToSend,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempMsg]);

    // Send to Supabase DB
    await sendChatMessage(activeItemId, currentUserEmail, currentUserName, textToSend);
  };

  return (
    <div className="bg-[#f8f9ff] text-[#0b1c30] overflow-hidden h-screen flex flex-col font-sans">
      {/* Top Navigation Bar */}
      <header className="fixed top-0 w-full z-50 backdrop-blur-xl bg-white/70 shadow-sm border-b border-slate-200/50">
        <div className="flex items-center justify-between px-4 h-[72px]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('messages_inbox', 'push_back')}
              className="active:scale-95 transition-transform p-2 -ml-2 text-[#002045] cursor-pointer"
              aria-label="Back"
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-[#d6e3ff] flex items-center justify-center">
                  <span className="material-symbols-outlined text-[#002045]">person</span>
                </div>
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
              </div>
              <div className="flex flex-col">
                <span className="font-semibold text-sm text-[#002045] leading-tight">Campus Live Chat</span>
                <span className="text-[10px] font-medium text-green-600 font-bold uppercase tracking-wider flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></span>
                  Realtime Supabase
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1 text-[#43474e]">
            <button type="button" className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-100 cursor-pointer">
              <span className="material-symbols-outlined">call</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Chat Canvas */}
      <main className="flex-1 overflow-y-auto mt-[72px] mb-[80px] px-4 flex flex-col gap-3 pt-4 no-scrollbar">
        {/* Safety Banner */}
        {safetyBannerOpen && (
          <div className="bg-[#fed65b]/20 border border-[#fed65b]/40 rounded-xl p-4 mb-2 flex items-start gap-3">
            <span className="material-symbols-outlined text-[#735c00] text-xl">gpp_maybe</span>
            <div className="flex-1">
              <p className="font-semibold text-[#735c00] text-xs mb-1">Safe Meeting Tips</p>
              <p className="text-[11px] leading-relaxed text-[#745c00]">
                Meet in well-lit, public areas like the Student Union. Avoid secluded spots or private residences.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSafetyBannerOpen(false)}
              className="text-[#735c00] hover:opacity-70 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-8">
            <span className="material-symbols-outlined animate-spin text-[#002045] text-3xl">sync</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs font-semibold">
            No messages yet. Send a message to start real-time chat!
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.sender_email === currentUserEmail;
            return (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[80%] ${
                  isMe ? 'self-end items-end' : 'self-start items-start'
                }`}
              >
                {!isMe && (
                  <span className="text-[10px] font-bold text-[#002045] mb-0.5 px-1">
                    {msg.sender_name || msg.sender_email}
                  </span>
                )}
                <div
                  className={`p-3.5 rounded-2xl shadow-sm text-sm leading-relaxed ${
                    isMe
                      ? 'bg-[#002045] text-white rounded-br-none'
                      : 'bg-white text-[#0b1c30] rounded-bl-none border border-slate-200/60'
                  }`}
                >
                  {msg.message}
                </div>
                <span className="text-[9px] text-[#74777f] mt-1 px-1">
                  {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })
        )}
      </main>

      {/* Bottom Input */}
      <footer className="fixed bottom-0 w-full backdrop-blur-xl bg-white/80 p-4 pb-6 z-50 border-t border-slate-200/50">
        <form onSubmit={handleSend} className="flex items-center gap-3 max-w-2xl mx-auto">
          <div className="flex-1 relative flex items-center">
            <input
              type="text"
              className="w-full bg-[#eff4ff] border-none rounded-full px-5 py-3 pr-4 text-sm placeholder:text-[#43474e]/60 focus:ring-2 focus:ring-[#002045]/20 outline-none"
              placeholder="Type a real-time message..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="w-11 h-11 flex items-center justify-center rounded-full bg-[#002045] text-white shadow-lg active:scale-90 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined">send</span>
          </button>
        </form>
      </footer>
    </div>
  );
};
