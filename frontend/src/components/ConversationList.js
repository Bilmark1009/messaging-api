import React, { useState, useEffect } from 'react';
import { conversationAPI, userAPI } from '../api';
import './ConversationList.css';

const ConversationList = ({ onConversationSelect, selectedConversationId }) => {
  const [conversations, setConversations] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUsers, setShowUsers] = useState(false);

  useEffect(() => {
    fetchConversations();
    fetchUsers();
  }, []);

  const fetchConversations = async () => {
    try {
      const response = await conversationAPI.getConversations();
      setConversations(response.data);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await userAPI.getUsers();
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const createConversation = async (userId) => {
    try {
      const response = await conversationAPI.createConversation(userId);
      const newConversation = response.data;
      setConversations(prev => [newConversation, ...prev]);
      setShowUsers(false);
      onConversationSelect(newConversation.id);
    } catch (error) {
      console.error('Error creating conversation:', error);
    }
  };

  const getConversationName = (conversation) => {
    const otherUsers = conversation.users.filter(user => user.id !== getCurrentUserId());
    return otherUsers.length > 0 ? otherUsers[0].name : 'Unknown';
  };

  const getCurrentUserId = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    return user ? user.id : null;
  };

  const getLastMessage = (conversation) => {
    if (conversation.messages && conversation.messages.length > 0) {
      const message = conversation.messages[0];
      return message.body.length > 30 ? message.body.substring(0, 30) + '...' : message.body;
    }
    return 'No messages yet';
  };

  if (loading) {
    return <div className="conversation-list loading">Loading conversations...</div>;
  }

  return (
    <div className="conversation-list">
      <div className="conversation-list-header">
        <h3>Messages</h3>
        <button 
          className="new-chat-btn"
          onClick={() => setShowUsers(!showUsers)}
        >
          New Chat
        </button>
      </div>

      {showUsers && (
        <div className="users-list">
          <h4>Start a conversation</h4>
          {users
            .filter(user => user.id !== getCurrentUserId())
            .map(user => (
              <div 
                key={user.id} 
                className="user-item"
                onClick={() => createConversation(user.id)}
              >
                <div className="user-avatar">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="user-info">
                  <div className="user-name">{user.name}</div>
                  <div className="user-email">{user.email}</div>
                </div>
              </div>
            ))}
        </div>
      )}

      <div className="conversations">
        {conversations.map(conversation => (
          <div
            key={conversation.id}
            className={`conversation-item ${selectedConversationId === conversation.id ? 'active' : ''}`}
            onClick={() => onConversationSelect(conversation.id)}
          >
            <div className="conversation-avatar">
              {getConversationName(conversation).charAt(0).toUpperCase()}
            </div>
            <div className="conversation-info">
              <div className="conversation-name">
                {getConversationName(conversation)}
              </div>
              <div className="last-message">
                {getLastMessage(conversation)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ConversationList;
