import React, { useState, useEffect } from 'react';
import { UserCircleIcon } from '@heroicons/react/24/solid';
import { useSelector } from 'react-redux';
import axios from 'axios';

const ChatContactList = ({ onSelectContact, selectedContactId, socket }) => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useSelector((state) => state.auth);

  const fetchContacts = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/messages/contacts/${user.userId}`);
      setContacts(response.data);
    } catch (error) {
      console.error("Error fetching contacts:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.userId) fetchContacts();
  }, [user]);

  // --- FIX: Real-time update for sidebar ---
  useEffect(() => {
    if (!socket) return; // Wait for socket connection

    const handleNewMessage = () => {
      // Reload list to update "Last Message" text
      fetchContacts(); 
    };

    socket.on('receive_message', handleNewMessage);

    return () => {
      socket.off('receive_message', handleNewMessage);
    };
  }, [socket]);

  return (
    <div className="border-r border-slate-200 h-full flex flex-col">
      <div className="p-4 border-b border-slate-200 bg-white sticky top-0 z-10">
        <h2 className="text-xl font-bold text-slate-800">Messages</h2>
      </div>
      <div className="flex-1 overflow-y-auto bg-white">
        {loading ? (
          <p className="p-4 text-slate-500 text-sm">Loading contacts...</p>
        ) : contacts.length > 0 ? (
          contacts.map(contact => (
            <button
              key={contact.id}
              onClick={() => onSelectContact(contact)}
              className={`flex items-center w-full p-4 hover:bg-slate-50 transition-colors border-b border-slate-50 ${
                selectedContactId === contact.id ? 'bg-blue-50 border-l-4 border-l-blue-600' : ''
              }`}
            >
              <UserCircleIcon className="w-12 h-12 text-slate-300 mr-3" />
              <div className="grow text-left min-w-0">
                <h3 className="font-semibold text-slate-700 truncate">{contact.name}</h3>
                <p className="text-sm text-slate-500 truncate">{contact.lastMessage}</p>
              </div>
            </button>
          ))
        ) : (
          <p className="p-4 text-slate-400 text-sm text-center mt-10">No conversations yet.</p>
        )}
      </div>
    </div>
  );
};

export default ChatContactList;