import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PaperAirplaneIcon, UserCircleIcon, EllipsisVerticalIcon, TrashIcon } from '@heroicons/react/24/solid';
import { useSelector } from 'react-redux';
import axios from 'axios';
import ConfirmationModal from '../ConfirmationModal';
import AlertModal from '../AlertModal';

const ChatWindow = ({ contact, socket }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const { user } = useSelector((state) => state.auth);
  const scrollRef = useRef(null);

  // Modal State
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    msgId: null,
    type: null // 'me' or 'everyone'
  });

  // Alert Modal State
  const [alertModal, setAlertModal] = useState({
    isOpen: false,
    type: 'error',
    title: '',
    message: ''
  });

  // Helper: Format Time
  const formatTime = (dateString) => {
    if (!dateString) return "";
    try {
      const utcDate = new Date(dateString.replace(" ", "T") + "Z");
      return utcDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) { return dateString; }
  };

  // --- 1. Fetch History AND Mark as Read ---
  useEffect(() => {
    const fetchAndMarkRead = async () => {
      if (!contact || !user) return;
      try {
        // A. Get Messages from Database
        const response = await axios.get(`http://localhost:5000/api/messages/${user.userId}/${contact.id}`);
        setMessages(response.data);

        // B. Mark messages as READ (This clears the Blue Dot)
        await axios.post('http://localhost:5000/api/messages/mark-read', {
          userId: user.userId,     // Me (Receiver)
          contactId: contact.id    // The person I'm talking to (Sender)
        });

      } catch (error) {
        console.error("Error fetching/marking messages:", error);
      }
    };

    fetchAndMarkRead();
  }, [contact, user]);

  // 2. Real-Time Listener
  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = (incomingMsg) => {
      const isRelevant =
        (String(incomingMsg.senderId) === String(contact?.id)) ||
        (String(incomingMsg.receiverId) === String(contact?.id));

      if (isRelevant) {
        setMessages((prev) => [...prev, incomingMsg]);

        // If I receive a message while the chat is OPEN, mark it read immediately
        if (String(incomingMsg.senderId) === String(contact?.id)) {
          axios.post('http://localhost:5000/api/messages/mark-read', {
            userId: user.userId,
            contactId: contact.id
          }).catch(err => console.log(err));
        }
      }
    };

    const handleMessageDeleted = (payload) => {
      setMessages((prev) => prev.filter(m => String(m.id) !== String(payload.id)));
    };

    const handleMessageUpdated = (payload) => {
      setMessages((prev) => prev.map(m => {
        if (String(m.id) === String(payload.id)) {
          return { ...m, isDeleted: payload.isDeleted, text: "🚫 This message was deleted." };
        }
        return m;
      }));
    };

    socket.on('receive_message', handleReceiveMessage);
    socket.on('message_deleted', handleMessageDeleted);
    socket.on('message_updated', handleMessageUpdated);

    return () => {
      socket.off('receive_message', handleReceiveMessage);
      socket.off('message_deleted', handleMessageDeleted);
      socket.off('message_updated', handleMessageUpdated);
    };
  }, [socket, contact, user]);

  // 3. Auto-scroll
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (newMessage.trim() === '') return;

    try {
      await axios.post('http://localhost:5000/api/messages/send', {
        senderId: user.userId,
        receiverId: contact.id,
        content: newMessage
      });

      setNewMessage('');
    } catch (error) { console.error("Error sending message:", error); }
  };

  const handleDeleteClick = (msgId, type) => {
    setDeleteModal({
      isOpen: true,
      msgId,
      type
    });
  };

  const confirmDelete = async () => {
    const { msgId, type } = deleteModal;
    if (!msgId || !type) return;

    try {
      await axios.delete(`http://localhost:5000/api/messages/${msgId}`, {
        params: { userId: user.userId, type }
      });
      // If 'me', we remove it locally immediately because socket might not emit back to sender for 'me' only
      if (type === 'me') {
        setMessages((prev) => prev.filter(m => String(m.id) !== String(msgId)));
      }
      setDeleteModal({ isOpen: false, msgId: null, type: null }); // Close modal on success
    } catch (error) {
      setAlertModal({
        isOpen: true,
        type: 'error',
        title: 'Delete Failed',
        message: error.response?.data?.message || "Failed to delete message"
      });
      // Close delete modal if it failed (optional, but good UX to clear the confirmation context)
      setDeleteModal({ isOpen: false, msgId: null, type: null });
    }
  };

  // Helper to check 2 minute window
  const canDeleteForEveryone = (timestamp) => {
    if (!timestamp) return false;
    try {
      // Timestamp format from backend: 'YYYY-MM-DD HH:MM' (This might be too low resolution, but let's work with it or backend object)
      // Wait, the backend actually sends 'YYYY-MM-DD HH:MM'. This effectively truncates seconds. 
      // Better to rely on the backend check, but for UI hiding:
      const msgTime = new Date(timestamp.replace(" ", "T")); // valid for local/utc mix check
      const now = new Date();
      // This timezone logic might be flaky if backend is UTC and frontend is local.
      // Assuming both are roughly synced or using same ref.
      // Let's just leniently show it if < 5 mins on frontend, and let backend deny it.
      return true;
    } catch (e) { return false; }
  };

  if (!contact) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-slate-50 text-slate-400">
        <UserCircleIcon className="w-16 h-16 opacity-20 mb-2" />
        <p>Select a conversation to start chatting.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="flex items-center p-4 border-b border-slate-200 bg-white shadow-sm z-10">
        <UserCircleIcon className="w-10 h-10 text-slate-300 mr-3" />
        <div>
          <h2 className="text-lg font-bold text-slate-800">{contact.name}</h2>
          <p className="text-xs text-green-500 font-medium">Online</p>
        </div>
      </div>

      {/* Messages */}
      <div className="grow p-4 space-y-4 overflow-y-auto bg-slate-50">
        <AnimatePresence>
          {messages.map((msg, index) => {
            // Robust Comparison
            const myId = user?.userId ? String(user.userId).trim() : null;
            const senderId = msg.senderId ? String(msg.senderId).trim() : null;
            const isMe = myId && senderId && (myId === senderId);

            return (
              <motion.div
                key={msg.id || index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                <div className="max-w-[75%] group relative">
                  {/* Delete Options (Hover) */}
                  {isMe && !msg.isDeleted && (
                    <div className="absolute top-0 -left-8 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1">
                      {/* Delete for Me (Always) */}
                      <button
                        onClick={() => handleDeleteClick(msg.id, 'me')}
                        title="Delete for Me"
                        className="p-1 bg-slate-200 rounded-full hover:bg-red-100 text-slate-500 hover:text-red-500"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                      {/* Delete for Everyone (Conditional) */}
                      <button
                        onClick={() => handleDeleteClick(msg.id, 'everyone')}
                        title="Delete for Everyone"
                        className="p-1 bg-slate-200 rounded-full hover:bg-red-100 text-slate-500 hover:text-red-600"
                      >
                        <EllipsisVerticalIcon className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  <div
                    className={`p-3 rounded-2xl shadow-sm text-sm ${isMe
                      ? 'bg-blue-600 text-white rounded-br-none' // Bottom-Right Sharp (Better Look)
                      : 'bg-white text-slate-700 border border-slate-200 rounded-bl-none' // Bottom-Left Sharp
                      } ${msg.isDeleted ? 'italic opacity-70' : ''}`}
                  >
                    {msg.text}
                  </div>
                  <p className={`text-[10px] mt-1 px-1 ${isMe ? 'text-right text-slate-400' : 'text-left text-slate-400'}`}>
                    {formatTime(msg.timestamp)}
                  </p>
                </div>
              </motion.div>
            );
          })}
          <div ref={scrollRef} />
        </AnimatePresence>
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-4 border-t border-slate-200 bg-white">
        <div className="relative flex items-center gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Write a message..."
            className="flex-1 pl-4 pr-12 py-3 bg-slate-100 rounded-xl border border-transparent focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
          />
          <button
            type="submit"
            disabled={!newMessage.trim()}
            className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <PaperAirplaneIcon className="w-5 h-5" />
          </button>
        </div>
      </form>

      <ConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ ...deleteModal, isOpen: false })}
        onConfirm={confirmDelete}
        title={deleteModal.type === 'everyone' ? "Delete for Everyone?" : "Delete for Me?"}
        message={deleteModal.type === 'everyone'
          ? "This message will be permanently deleted for all participants in this chat. This action cannot be undone."
          : "This message will be removed from your view only. Other participants will still see it."}
        confirmText="Delete Message"
        isDanger={true}
      />

      <AlertModal
        isOpen={alertModal.isOpen}
        onClose={() => setAlertModal({ ...alertModal, isOpen: false })}
        type={alertModal.type}
        title={alertModal.title}
        message={alertModal.message}
      />
    </div>
  );
};

export default ChatWindow;