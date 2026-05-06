import { useState, useRef, useEffect } from 'react';
import { Send, MessageSquare } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function SellerMessages() {
  const { currentUser, messages, sendMessage, users } = useApp();
  const [selectedContact, setSelectedContact] = useState(null);
  const [text, setText] = useState('');
  const bottomRef = useRef(null);

  const myMessages = messages.filter(m => m.from === currentUser.id || m.to === currentUser.id);

  // Get unique contacts
  const contactIds = [...new Set(myMessages.map(m => m.from === currentUser.id ? m.to : m.from))];
  const contacts = contactIds.map(id => {
    const user = users.find(u => u.id === id);
    const lastMsg = myMessages.filter(m => m.from === id || m.to === id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
    return { id, name: user?.name || 'Unknown', avatar: user?.avatar || '??', lastMsg };
  });

  const conversation = selectedContact
    ? myMessages.filter(m => (m.from === currentUser.id && m.to === selectedContact) || (m.from === selectedContact && m.to === currentUser.id))
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    : [];

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [conversation.length]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim() || !selectedContact) return;
    sendMessage({ to: selectedContact, toName: contacts.find(c => c.id === selectedContact)?.name, text: text.trim(), houseId: null, houseTitle: '' });
    setText('');
  };

  return (
    <div className="card overflow-hidden" style={{ height: 'calc(100vh - 160px)' }}>
      <div className="flex h-full">
        {/* Contacts */}
        <div className="w-72 border-r border-gray-100 flex flex-col flex-shrink-0">
          <div className="p-4 border-b border-gray-100">
            <h2 className="font-black text-gray-900">Messages</h2>
            <p className="text-xs text-gray-500">{contacts.length} conversations</p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {contacts.length === 0 && (
              <div className="text-center py-12 text-gray-400 px-4">
                <MessageSquare className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No messages yet</p>
              </div>
            )}
            {contacts.map(c => (
              <button key={c.id} onClick={() => setSelectedContact(c.id)}
                className={`w-full flex items-center gap-3 p-4 text-left hover:bg-gray-50 transition-colors border-b border-gray-50 ${selectedContact === c.id ? 'bg-primary-50 border-l-4 border-l-primary-500' : ''}`}>
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold text-sm flex-shrink-0">
                  {c.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm">{c.name}</p>
                  <p className="text-xs text-gray-500 truncate">{c.lastMsg?.text}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat */}
        <div className="flex-1 flex flex-col">
          {!selectedContact ? (
            <div className="flex-1 flex items-center justify-center text-gray-400">
              <div className="text-center">
                <MessageSquare className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <p className="font-semibold">Select a conversation</p>
              </div>
            </div>
          ) : (
            <>
              <div className="p-4 border-b border-gray-100 bg-white">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold text-sm">
                    {contacts.find(c => c.id === selectedContact)?.avatar}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{contacts.find(c => c.id === selectedContact)?.name}</p>
                    <p className="text-xs text-green-500">Online</p>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
                {conversation.map(msg => {
                  const isMe = msg.from === currentUser.id;
                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm ${isMe ? 'bg-primary-600 text-white rounded-br-sm' : 'bg-white text-gray-900 shadow-sm rounded-bl-sm'}`}>
                        <p>{msg.text}</p>
                        <p className={`text-xs mt-1 ${isMe ? 'text-primary-200' : 'text-gray-400'}`}>
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-100 flex gap-3">
                <input className="input flex-1" placeholder="Type a message..." value={text} onChange={e => setText(e.target.value)} />
                <button type="submit" disabled={!text.trim()} className="btn-primary px-4 py-3 disabled:opacity-50">
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
