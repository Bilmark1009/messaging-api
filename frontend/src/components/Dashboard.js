import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import ConversationList from './ConversationList';
import MessageThread from './MessageThread';
import './Dashboard.css';

const Dashboard = () => {
  const [selectedConversationId, setSelectedConversationId] = useState(null);
  const { user, logout } = useAuth();

  const handleConversationSelect = (conversationId) => {
    setSelectedConversationId(conversationId);
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Message App</h1>
          <div className="user-info">
            <span className="user-name">Welcome, {user?.name}</span>
            <button onClick={logout} className="logout-btn">
              Logout
            </button>
          </div>
        </div>
      </header>
      
      <div className="dashboard-content">
        <ConversationList 
          onConversationSelect={handleConversationSelect}
          selectedConversationId={selectedConversationId}
        />
        <MessageThread 
          conversationId={selectedConversationId}
          currentUserId={user?.id}
        />
      </div>
    </div>
  );
};

export default Dashboard;
