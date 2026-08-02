import { supabase } from '../lib/supabase';

export interface ChatMessage {
  id: string;
  item_id: string;
  sender_email: string;
  sender_name: string;
  message: string;
  created_at: string;
}

// ── Fetch Chat Messages for an Item ────────────────────────
export const fetchItemMessages = async (itemId: string): Promise<ChatMessage[]> => {
  const { data, error } = await supabase
    .from('chats')
    .select('*')
    .eq('item_id', itemId)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('fetchItemMessages error:', error);
    return [];
  }
  return data ?? [];
};

// ── Send Message ───────────────────────────────────────────
export const sendChatMessage = async (
  itemId: string,
  senderEmail: string,
  senderName: string,
  message: string
): Promise<ChatMessage | null> => {
  const { data, error } = await supabase
    .from('chats')
    .insert([
      {
        item_id: itemId,
        sender_email: senderEmail,
        sender_name: senderName,
        message,
      },
    ])
    .select()
    .single();

  if (error) {
    console.error('sendChatMessage error:', error);
    return null;
  }
  return data;
};

// ── Subscribe to Realtime Messages for an Item ──────────────
export const subscribeToItemChats = (
  itemId: string,
  onNewMessage: (msg: ChatMessage) => void
) => {
  const channel = supabase
    .channel(`item_chat_${itemId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'chats',
        filter: `item_id=eq.${itemId}`,
      },
      (payload) => {
        onNewMessage(payload.new as ChatMessage);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
};
