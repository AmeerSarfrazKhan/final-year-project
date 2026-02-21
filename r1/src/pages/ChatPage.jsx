import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux'; 
import { io } from 'socket.io-client'; 
import Header from '../components/Header';
import ChatContactList from '../components/chat/ChatContactList';
import ChatWindow from '../components/chat/ChatWindow';

const ChatPage = () => {
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const [selectedContact, setSelectedContact] = useState(location.state?.initialContact || null);
  
  // --- FIX: Use useState instead of useRef ---
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // 1. Initialize Socket
    const newSocket = io("http://localhost:5000");
    
    // 2. Store it in State (This triggers re-render for children)
    setSocket(newSocket);

    // 3. Join Room
    if (user?.userId) {
      newSocket.emit("join", { userId: user.userId });
    }

    // 4. Debugging Log
    newSocket.on("connect", () => {
      console.log("✅ Socket Connected:", newSocket.id);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [user]);

  useEffect(() => {
    if (location.state?.initialContact) {
      setSelectedContact(location.state.initialContact);
    }
  }, [location.state]);

  return (
    <div className="h-screen bg-white flex flex-col overflow-hidden">
      {/* <Header /> */}
      
      <div className="flex-1 flex overflow-hidden">
        
        {/* Sidebar */}
        <div className="w-full md:w-1/3 lg:w-1/4 border-r border-slate-200 overflow-y-auto bg-white">
          <ChatContactList 
            onSelectContact={setSelectedContact}
            selectedContactId={selectedContact?.id}
            socket={socket} // Pass the state object directly
          />
        </div>

        {/* Main Window */}
        <div className="hidden md:block md:w-2/3 lg:w-3/4 h-full bg-slate-50">
          <ChatWindow 
            contact={selectedContact} 
            socket={socket} // Pass the state object directly
          />
        </div>
        
        {/* Mobile View */}
        {selectedContact && (
          <div className="fixed inset-0 z-50 bg-white md:hidden">
            <button 
              onClick={() => setSelectedContact(null)}
              className="absolute top-4 left-4 p-2 bg-slate-100 rounded-full z-10 shadow-md"
            >
              <span className="text-xl">←</span>
            </button>
            <ChatWindow 
                contact={selectedContact} 
                socket={socket} 
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;