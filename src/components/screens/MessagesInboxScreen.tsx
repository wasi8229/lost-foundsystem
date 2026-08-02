import React, { useState } from 'react';
import { ScreenId, TransitionType } from '../../types';
import { mockChats } from '../../data/mockData';
import { BottomNav } from '../BottomNav';

interface MessagesInboxScreenProps {
  onNavigate: (screen: ScreenId, transition?: TransitionType) => void;
}

export const MessagesInboxScreen: React.FC<MessagesInboxScreenProps> = ({ onNavigate }) => {
  const [searchTerm, setSearchInput] = useState('');
  const [activeFilter, setActiveFilter] = useState('All Chats');

  const filteredChats = mockChats.filter((chat) => {
    const matchesSearch =
      chat.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      chat.itemTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      chat.lastMessage.toLowerCase().includes(searchTerm.toLowerCase());
    if (activeFilter === 'Unread') return matchesSearch && chat.unread;
    return matchesSearch;
  });

  return (
    <div className="bg-[#f8f9ff] text-[#0b1c30] min-h-screen font-sans antialiased pb-24">
      {/* Top App Bar */}
      <header className="fixed top-0 w-full z-40 backdrop-blur-xl bg-white/70 shadow-sm flex items-center justify-between px-4 h-14 border-b border-slate-200/50">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#002045]">school</span>
          <h1 className="text-xl font-bold text-[#002045] tracking-tight">Messages</h1>
        </div>
        <button
          type="button"
          className="hover:bg-slate-100 p-2 rounded-full active:scale-95 transition-transform duration-200 text-[#43474e] cursor-pointer"
        >
          <span className="material-symbols-outlined">more_vert</span>
        </button>
      </header>

      <main className="pt-20 px-4 max-w-2xl mx-auto">
        {/* Search Section */}
        <div className="mb-4 sticky top-[52px] z-30 py-2 bg-[#f8f9ff]/90 backdrop-blur-md">
          <div className="relative group">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#74777f] group-focus-within:text-[#002045]">
              search
            </span>
            <input
              type="text"
              className="w-full h-12 pl-12 pr-4 bg-white border border-slate-200 rounded-xl shadow-sm focus:ring-2 focus:ring-[#002045]/20 text-sm placeholder:text-[#74777f] outline-none"
              placeholder="Search conversations..."
              value={searchTerm}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex gap-2 mb-4 overflow-x-auto no-scrollbar pb-2">
          {['All Chats', 'Unread', 'Lost Items', 'Found Items'].map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-transform active:scale-95 cursor-pointer ${
                activeFilter === filter
                  ? 'bg-[#002045] text-white shadow-sm'
                  : 'bg-white text-[#43474e] border border-[#c4c6cf] hover:bg-slate-50'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* Conversation List */}
        <div className="space-y-3">
          {filteredChats.map((chat) => (
            <div
              key={chat.id}
              onClick={() => onNavigate('chat_with_owner', 'push')}
              className="bg-white rounded-xl p-4 border border-slate-200/60 shadow-sm hover:shadow-md transition-all cursor-pointer flex items-center gap-3 active:scale-[0.98]"
            >
              <div className="relative flex-shrink-0">
                <img
                  className="w-12 h-12 rounded-full object-cover"
                  src={chat.avatarUrl}
                  alt={chat.ownerName}
                  referrerPolicy="no-referrer"
                />
                {chat.unread && (
                  <span className="absolute top-0 right-0 w-3 h-3 bg-[#002045] border-2 border-white rounded-full"></span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-bold text-sm text-[#002045] truncate">{chat.ownerName}</h3>
                  <span className="text-[11px] text-[#74777f]">{chat.timeAgo}</span>
                </div>
                <p className="text-xs text-[#43474e] truncate font-medium mb-1">{chat.lastMessage}</p>
                <span className="text-[10px] font-semibold text-[#002045] bg-[#e5eeff] px-2 py-0.5 rounded">
                  {chat.itemTitle}
                </span>
              </div>

              <img
                className="w-10 h-10 rounded-lg object-cover flex-shrink-0 border border-slate-100"
                src={chat.itemImageUrl}
                alt={chat.itemTitle}
                referrerPolicy="no-referrer"
              />
            </div>
          ))}

          {filteredChats.length === 0 && (
            <div className="text-center py-16">
              <span className="material-symbols-outlined text-4xl text-[#74777f] mb-2">forum</span>
              <p className="text-sm font-semibold text-[#002045]">No messages found</p>
              <p className="text-xs text-[#43474e] mt-1">Try another search term or filter.</p>
            </div>
          )}
        </div>
      </main>

      {/* FAB for New Message */}
      <button
        type="button"
        onClick={() => onNavigate('post_item', 'slide_up')}
        className="fixed right-4 bottom-24 w-14 h-14 bg-[#fed65b] text-[#745c00] rounded-2xl shadow-xl flex items-center justify-center z-40 active:scale-90 transition-all duration-200 cursor-pointer"
        aria-label="New Message / Post"
      >
        <span className="material-symbols-outlined text-3xl">edit_square</span>
      </button>

      {/* Bottom Navigation with anchor elements */}
      <BottomNav currentScreen="dashboard_3d" onNavigate={onNavigate} asAnchor={true} />
    </div>
  );
};
