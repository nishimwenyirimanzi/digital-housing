import { useState, useRef, useEffect } from 'react';
import { Send, MessageSquare, Plus, Search, X, Shield, Building2, ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function CustomerMessages() {
  const { currentUser, messages, sendMessage, users } = useApp();
  const [selectedContact, setSelectedContact] = useState(null);
  const [text, setText] = useState('');
  const [showNewChat, setShowNewChat] = useState(false);
  const [contactSearch, setContactSearch] = useState('');
  const bottomRef = useRef(null);

  // All messages involving this customer
  const myMessages = messages.filter(m => m.from === currentUser.id || m.to === currentUser.id);

  // Build existing conversation contacts
  const contactIds = [...new Set(myMessages.map(m => m.from === currentUser.id ? m.to : m.from))];
  const contacts = contactIds.map(id => {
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
      unread: thread.filter(m => m.from === id && !m.read).length,
    };
  }).sort((a, b) => new Date(b.lastMsg?.createdAt || 0) - new Date(a.lastMsg?.createdAt || 0));

  // People customer can start a NEW chat with (admins + sellers not already in contacts)
  const reachable = users.filter(u =>
    (u.role === 'admin' || u.role === 'seller') &&
    u.id !== currentUser.id &&
    !contactIds.includes(u.id) &&
    (u.name.toLowerCase().includes(contactSearch.toLowerCase()) ||
     u.email.toLowerCase().includes(contactSearch.toLowerCase()))
  );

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

  const startChat = (user) => {
    setSelectedContact(user.id);
    setShowNewChat(false);
    setContactSearch('');
  };

  const roleColors = {
    admin:    'bg-red-100 text-red-700',
    seller:   'bg-blue-100 text-blue-700',
    customer: 'bg-green-100 text-green-700',
  };
  const roleAvatarBg = {
    admin:  'bg-red-100 text-red-700',
    seller: 'bg-blue-100 text-blue-700',
  };

  return (
    <div className="card overflow-hidden" style={{ height: 'calc(100vh - 160px)' }}>
      <div className="flex h-full">

        {/* ── Sidebar ── */}
        <div className="w-72 border-r border-gray-100 flex flex-col flex-shrink-0">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h2 className="font-black text-gray-900">Messages</h2>
              <p className="text-xs text-gray-500">{contacts.length} conversation{contacts.length !== 1 ? 's' : ''}</p>
            </div>
            <button
              onClick={() => setShowNewChat(true)}
              className="flex items-center gap-1.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold px-3 py-2 rounded-xl transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> New
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {contacts.length === 0 && (
              <div className="text-center py-10 px-4 text-gray-400">
                <MessageSquare className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm font-medium">No conversations yet</p>
                <p className="text-xs mt-1">Click "New" to message admin or a seller</p>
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
                    {c.unread > 0 && (
                      <span className="bg-primary-600 text-white text-xs rounded-full px-1.5 py-0.5 flex-shrink-0">{c.unread}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className={`badge text-xs py-0 px-1.5 ${roleColors[c.role]}`}>{c.role}</span>
                    <p className="text-xs text-gray-400 truncate">{c.lastMsg?.text}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* ── Chat area ── */}
        <div className="flex-1 flex flex-col min-w-0">
          {!selectedContact ? (
            <div className="flex-1 flex items-center justify-center text-gray-400">
              <div className="text-center px-6">
                <MessageSquare className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <p className="font-bold text-lg text-gray-600">Your Messages</p>
                <p className="text-sm mt-1 mb-5">Chat with admin or sellers about properties</p>
                <button onClick={() => setShowNewChat(true)}
                  className="btn-primary flex items-center gap-2 mx-auto">
                  <Plus className="w-4 h-4" /> Start a Conversation
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Chat header */}
              <div className="px-5 py-3.5 border-b border-gray-100 bg-white flex items-center gap-3">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${roleAvatarBg[selectedUser?.role] || 'bg-gray-100 text-gray-600'}`}>
                  {selectedUser?.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-900 text-sm">{selectedUser?.name}</p>
                  <div className="flex items-center gap-1.5">
                    <span className={`badge text-xs py-0 px-1.5 ${roleColors[selectedUser?.role]}`}>{selectedUser?.role}</span>
                    {selectedUser?.role === 'admin' && <span className="text-xs text-gray-400">Platform Administrator</span>}
                    {selectedUser?.role === 'seller' && <span className="text-xs text-gray-400">Property Seller</span>}
                  </div>
                </div>
                <div className="w-2 h-2 bg-green-400 rounded-full flex-shrink-0" title="Online" />
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
                {conversation.length === 0 && (
                  <div className="text-center py-8 text-gray-400">
                    <p className="text-sm">No messages yet. Say hello! 👋</p>
                  </div>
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
                        ${isMe ? 'bg-primary-600 text-white rounded-br-sm' : 'bg-white text-gray-900 rounded-bl-sm'}`}>
                        {msg.houseTitle && (
                          <p className={`text-xs mb-1 font-semibold ${isMe ? 'text-primary-200' : 'text-primary-600'}`}>
                            🏠 Re: {msg.houseTitle}
                          </p>
                        )}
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

              {/* Input */}
              <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-100 flex gap-3">
                <input
                  className="input flex-1"
                  placeholder={`Message ${selectedUser?.name}...`}
                  value={text}
                  onChange={e => setText(e.target.value)}
                />
                <button type="submit" disabled={!text.trim()}
                  className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-3 rounded-xl transition-colors disabled:opacity-40 flex-shrink-0">
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      {/* ── New Chat Modal ── */}
      {showNewChat && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h3 className="font-black text-gray-900">New Conversation</h3>
              <button onClick={() => { setShowNewChat(false); setContactSearch(''); }}
                className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            <div className="p-4">
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input className="input pl-10" placeholder="Search admin or sellers..."
                  value={contactSearch} onChange={e => setContactSearch(e.target.value)} autoFocus />
              </div>

              {/* Admins section */}
              {(() => {
                const admins = users.filter(u => u.role === 'admin' && !contactIds.includes(u.id) &&
                  (u.name.toLowerCase().includes(contactSearch.toLowerCase()) || u.email.toLowerCase().includes(contactSearch.toLowerCase())));
                return admins.length > 0 ? (
                  <div className="mb-3">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1 mb-2 flex items-center gap-1">
                      <Shield className="w-3 h-3" /> Admin Support
                    </p>
                    {admins.map(u => (
                      <button key={u.id} onClick={() => startChat(u)}
                        className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-50 transition-colors text-left group">
                        <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center text-red-700 font-bold text-sm flex-shrink-0">
                          {u.avatar}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-900 text-sm">{u.name}</p>
                          <p className="text-xs text-gray-500 truncate">{u.email}</p>
                        </div>
                        <span className="badge bg-red-100 text-red-700 text-xs">Admin</span>
                        <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-red-500 transition-colors" />
                      </button>
                    ))}
                  </div>
                ) : null;
              })()}

              {/* Sellers section */}
              {(() => {
                const sellers = users.filter(u => u.role === 'seller' && !contactIds.includes(u.id) &&
                  (u.name.toLowerCase().includes(contactSearch.toLowerCase()) || u.email.toLowerCase().includes(contactSearch.toLowerCase())));
                return sellers.length > 0 ? (
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1 mb-2 flex items-center gap-1">
                      <Building2 className="w-3 h-3" /> Sellers
                    </p>
                    <div className="max-h-52 overflow-y-auto space-y-1">
                      {sellers.map(u => (
                        <button key={u.id} onClick={() => startChat(u)}
                          className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-blue-50 transition-colors text-left group">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-sm flex-shrink-0">
                            {u.avatar}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-900 text-sm">{u.name}</p>
                            <p className="text-xs text-gray-500 truncate">{u.email}</p>
                          </div>
                          <span className="badge bg-blue-100 text-blue-700 text-xs">Seller</span>
                          <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-500 transition-colors" />
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null;
              })()}

              {/* Already chatting with everyone */}
              {reachable.length === 0 && contactSearch === '' && (
                <div className="text-center py-6 text-gray-400">
                  <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">You're already chatting with everyone!</p>
                </div>
              )}
              {reachable.length === 0 && contactSearch !== '' && (
                <div className="text-center py-6 text-gray-400">
                  <p className="text-sm">No results for "{contactSearch}"</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
