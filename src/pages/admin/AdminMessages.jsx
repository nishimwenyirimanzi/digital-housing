import { useState, useRef, useEffect } from 'react';
import { Send, MessageSquare, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function AdminMessages() {
  const { currentUser, messages, sendMessage, users } = useApp();
  const [selectedContact, setSelectedContact] = useState(null);
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const bottomRef = useRef(null);

  const myMessages = messages.filter(m => m.from === currentUser.id || m.to === currentUser.id);

  const contactIds = [...new Set(myMessages.map(m => m.from === currentUser.id ? m.to : m.from))];
  const contacts = contactIds
    .map(id => {
      const user = users.find(u => u.id === id);
      const thread = myMessages
        .filter(m => m.from === id || m.to === id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return {
        id,
        name: user?.name || 'Unknown',
        avatar: user?.avatar || '??',
        role: user?.role || 'unknown',
        lastMsg: thread[0],
        unread: thread.filter(m => m.from === id).length,
      };
    })
    .filter(c =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.lastMsg?.text?.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => new Date(b.lastMsg?.createdAt || 0) - new Date(a.lastMsg?.createdAt || 0));

  const conversation = selectedContact
    ? myMessages
        .filter(m =>
          (m.from === currentUser.id && m.to === selectedContact) ||
          (m.from === selectedContact && m.to === currentUser.id)
        )
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    : [];

  const selectedUser = users.find(u => u.id === selectedContact);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation.length]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim() || !selectedContact) return;
    sendMessage({
      to: selectedContact,
      toName: selectedUser?.name || '',
      text: text.trim(),
      houseId: null,
      houseTitle: '',
    });
    setText('');
  };

  const roleColors = {
    admin:    'bg-red-100 text-red-700',
    seller:   'bg-blue-100 text-blue-700',
    customer: 'bg-green-100 text-green-700',
  };
  const roleAvatarBg = {
    admin:    'bg-red-100 text-red-700',
    seller:   'bg-blue-100 text-blue-700',
    customer: 'bg-green-100 text-green-700',
  };

  return (
    <div className="card overflow-hidden" style={{ height: 'calc(100vh - 160px)' }}>
      <div className="flex h-full">

        {/* Sidebar */}
        <div className="w-72 border-r border-gray-100 flex flex-col flex-shrink-0">
          <div className="p-4 border-b border-gray-100">
            <h2 className="font-black text-gray-900 mb-3">All Messages</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input className="input pl-9 py-2 text-sm" placeholder="Search conversations..."
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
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
                className={`w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-gray-50 transition-colors border-b border-gray-50
                  ${selectedContact === c.id ? 'bg-primary-50 border-l-4 border-l-primary-500' : ''}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${roleAvatarBg[c.role] || 'bg-gray-100 text-gray-600'}`}>
                  {c.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <p className="font-semibold text-gray-900 text-sm truncate">{c.name}</p>
                    <span className={`badge text-xs py-0 px-1.5 flex-shrink-0 ${roleColors[c.role]}`}>{c.role}</span>
                  </div>
                  <p className="text-xs text-gray-400 truncate mt-0.5">{c.lastMsg?.text}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat */}
        <div className="flex-1 flex flex-col min-w-0">
          {!selectedContact ? (
            <div className="flex-1 flex items-center justify-center text-gray-400">
              <div className="text-center">
                <MessageSquare className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <p className="font-semibold text-gray-600">Select a conversation</p>
                <p className="text-sm mt-1">Reply to customers and sellers</p>
              </div>
            </div>
          ) : (
            <>
              <div className="px-5 py-3.5 border-b border-gray-100 bg-white flex items-center gap-3">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${roleAvatarBg[selectedUser?.role] || 'bg-gray-100'}`}>
                  {selectedUser?.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-900 text-sm">{selectedUser?.name}</p>
                  <div className="flex items-center gap-1.5">
                    <span className={`badge text-xs py-0 px-1.5 ${roleColors[selectedUser?.role]}`}>{selectedUser?.role}</span>
                    <span className="text-xs text-gray-400">{selectedUser?.email}</span>
                  </div>
                </div>
                <div className="w-2 h-2 bg-green-400 rounded-full" title="Online" />
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
                {conversation.length === 0 && (
                  <div className="text-center py-8 text-gray-400 text-sm">No messages yet</div>
                )}
                {conversation.map(msg => {
                  const isMe = msg.from === currentUser.id;
                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} items-end gap-2`}>
                      {!isMe && (
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${roleAvatarBg[selectedUser?.role] || 'bg-gray-200'}`}>
                          {selectedUser?.avatar}
                        </div>
                      )}
                      <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm shadow-sm
                        ${isMe ? 'bg-red-600 text-white rounded-br-sm' : 'bg-white text-gray-900 rounded-bl-sm'}`}>
                        {msg.houseTitle && (
                          <p className={`text-xs mb-1 font-semibold ${isMe ? 'text-red-200' : 'text-primary-600'}`}>
                            🏠 Re: {msg.houseTitle}
                          </p>
                        )}
                        <p>{msg.text}</p>
                        <p className={`text-xs mt-1 ${isMe ? 'text-red-200' : 'text-gray-400'}`}>
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-100 flex gap-3">
                <input className="input flex-1" placeholder={`Reply to ${selectedUser?.name}...`}
                  value={text} onChange={e => setText(e.target.value)} />
                <button type="submit" disabled={!text.trim()}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-xl transition-colors disabled:opacity-40 flex-shrink-0">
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
