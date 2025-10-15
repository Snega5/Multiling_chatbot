import { useState, useRef, useEffect } from 'react';
import { Send, LogOut, Languages, MessageSquare, User } from 'lucide-react';
import { userAPI, messageAPI } from '../services/api';

const ChatPage = ({ user, onLogout }) => {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [autoTranslate, setAutoTranslate] = useState(true);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Fetch all users on mount (with delay to ensure token is set)
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Fetch messages when user is selected
  useEffect(() => {
    if (selectedUser) {
      fetchConversation(selectedUser.id);
    }
  }, [selectedUser]);

  const fetchUsers = async () => {
    try {
      const response = await userAPI.getAllUsers();
      console.log('Fetched users:', response.data.users);
      setUsers(response.data.users);
      
      // Auto-select first user if available
      if (response.data.users.length > 0 && !selectedUser) {
        setSelectedUser(response.data.users[0]);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      // Retry after a short delay if it fails
      setTimeout(() => fetchUsers(), 1000);
    }
  };

  const fetchConversation = async (userId) => {
    try {
      const response = await messageAPI.getConversation(userId);
      const msgs = response.data.messages.map(msg => ({
        id: msg.id,
        sender: msg.sender_username,
        senderLanguage: msg.sender_language,
        originalText: msg.original_text,
        translatedText: msg.translated_text,
        timestamp: new Date(msg.created_at).toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        isOwn: msg.sender_id === user.id
      }));
      setMessages(msgs);
      scrollToBottom();
    } catch (error) {
      console.error('Error fetching conversation:', error);
    }
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser || loading) return;

    setLoading(true);
    try {
      const response = await messageAPI.sendMessage({
        receiver_id: selectedUser.id,
        text: newMessage
      });

      const msg = response.data.data;
      const newMsg = {
        id: msg.id,
        sender: user.username,
        senderLanguage: msg.sender_language,
        originalText: msg.original_text,
        translatedText: msg.translated_text,
        timestamp: new Date(msg.created_at).toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        isOwn: true
      };

      setMessages([...messages, newMsg]);
      setNewMessage('');
      scrollToBottom();
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleUserSelect = (selectedUser) => {
    setSelectedUser(selectedUser);
  };

  const handleLogout = async () => {
    try {
      onLogout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex">
      {/* Sidebar */}
      <div className="w-80 bg-gray-900 border-r border-gray-800 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-primary to-secondary p-2 rounded-lg">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-white font-bold">MultiLing Chat</h2>
                <p className="text-gray-400 text-sm">{user.username}</p>
                <p className="text-xs text-gray-500">🌐 {user.preferred_language}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
              title="Logout"
            >
              <LogOut className="w-5 h-5 text-gray-400 hover:text-red-400" />
            </button>
          </div>

          {/* Auto-translate Toggle */}
          <div className="flex items-center justify-between bg-gray-800 p-3 rounded-lg">
            <div className="flex items-center gap-2">
              <Languages className={`w-5 h-5 ${autoTranslate ? 'text-primary' : 'text-gray-500'}`} />
              <span className="text-gray-300 text-sm font-medium">Auto Translate</span>
            </div>
            <button
              onClick={() => setAutoTranslate(!autoTranslate)}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                autoTranslate ? 'bg-gradient-to-r from-primary to-secondary' : 'bg-gray-700'
              }`}
            >
              <div
                className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                  autoTranslate ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Users List */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-4">
            <h3 className="text-gray-400 text-xs font-semibold uppercase mb-3">
              Active Chats ({users.length})
            </h3>
            {users.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-4">No users available</p>
            ) : (
              users.map((u) => (
                <button
                  key={u.id}
                  onClick={() => handleUserSelect(u)}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg mb-2 transition-all ${
                    selectedUser?.id === u.id
                      ? 'bg-gray-800 border border-gray-700'
                      : 'hover:bg-gray-800/50'
                  }`}
                >
                  <div className="relative">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
                      <User className="w-6 h-6 text-white" />
                    </div>
                    <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-gray-900 ${
                      u.is_online ? 'bg-green-500' : 'bg-gray-500'
                    }`} />
                  </div>
                  <div className="flex-1 text-left">
                    <h4 className="text-white font-medium">{u.username}</h4>
                    <p className="text-gray-400 text-sm flex items-center gap-1">
                      <Languages className="w-3 h-3" />
                      {u.preferred_language}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedUser ? (
          <>
            {/* Chat Header */}
            <div className="bg-gray-900 border-b border-gray-800 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold">{selectedUser.username}</h3>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${selectedUser.is_online ? 'bg-green-500' : 'bg-gray-500'}`} />
                      <span className="text-gray-400 text-sm">
                        {selectedUser.is_online ? 'Online' : 'Offline'}
                      </span>
                      <span className="text-gray-500 text-sm">• {selectedUser.preferred_language}</span>
                    </div>
                  </div>
                </div>
                
                {/* Translation Info */}
                {autoTranslate && (
                  <div className="bg-gray-800 px-3 py-2 rounded-lg">
                    <p className="text-xs text-gray-400">
                      Translating: <span className="text-primary font-semibold">{user.preferred_language}</span> ↔️ <span className="text-secondary font-semibold">{selectedUser.preferred_language}</span>
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <p className="text-gray-500 text-center">
                    No messages yet. Start the conversation!
                  </p>
                </div>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.isOwn ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-md ${
                        message.isOwn
                          ? 'bg-gradient-to-r from-primary to-secondary'
                          : 'bg-gray-800'
                      } rounded-2xl p-4 shadow-lg`}
                    >
                      {!message.isOwn && (
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-semibold text-gray-400">
                            {message.sender}
                          </span>
                          <span className="text-xs text-gray-500">• {message.senderLanguage}</span>
                        </div>
                      )}
                      
                      <div className="mb-2">
                        <p className="text-white font-medium">{message.originalText}</p>
                      </div>

                      {autoTranslate && message.translatedText && (
                        <div className={`mt-2 pt-2 ${message.isOwn ? 'border-t border-white/20' : 'border-t border-gray-700'}`}>
                          <div className="flex items-center gap-1 mb-1">
                            <Languages className={`w-3 h-3 ${message.isOwn ? 'text-gray-200' : 'text-gray-400'}`} />
                            <span className={`text-xs ${message.isOwn ? 'text-gray-200' : 'text-gray-400'}`}>
                              {message.isOwn 
                                ? `Translation (${selectedUser.preferred_language}):`
                                : `Translation (${user.preferred_language}):`
                              }
                            </span>
                          </div>
                          <p className={`text-sm italic ${message.isOwn ? 'text-gray-100' : 'text-gray-300'}`}>
                            {message.translatedText}
                          </p>
                        </div>
                      )}

                      <span className={`text-xs mt-2 block text-right ${message.isOwn ? 'text-gray-200' : 'text-gray-400'}`}>
                        {message.timestamp}
                      </span>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="bg-gray-900 border-t border-gray-800 p-4">
              <form onSubmit={handleSendMessage} className="flex gap-3">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder={`Type in ${user.preferred_language}...`}
                    disabled={loading}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 placeholder-gray-500 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary focus:ring-opacity-20 transition-all disabled:opacity-50"
                  />
                  {autoTranslate && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 bg-gray-700 px-2 py-1 rounded text-xs text-gray-300">
                      <Languages className="w-3 h-3" />
                      <span>→ {selectedUser.preferred_language}</span>
                    </div>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={loading || !newMessage.trim()}
                  className="px-6 py-3 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-primary/50 transform hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  <Send className="w-5 h-5" />
                  {loading ? 'Sending...' : 'Send'}
                </button>
              </form>
              
              {autoTranslate && (
                <p className="text-xs text-gray-500 mt-2 text-center">
                  Your message will be translated from {user.preferred_language} to {selectedUser.preferred_language}
                </p>
              )}
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <MessageSquare className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">Select a user to start chatting</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;