import React, { useState, useEffect, useRef, useCallback } from 'react';
import { messageAPI } from '../api';
import echo from '../echo';
import './MessageThread.css';

const MessageThread = ({ conversationId, currentUserId }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const fetchMessages = useCallback(async () => {
    try {
      setLoading(true);
      const response = await messageAPI.getMessages(conversationId);
      setMessages(response.data);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  }, [conversationId]);

  const subscribeToChannel = useCallback(() => {
    echo.private(`conversation.${conversationId}`)
      .listen('MessageSent', (e) => {
        setMessages(prev => [...prev, e]);
      });
  }, [conversationId]);

  useEffect(() => {
    if (conversationId) {
      fetchMessages();
      subscribeToChannel();
    }

    return () => {
      if (conversationId) {
        echo.leave(`conversation.${conversationId}`);
      }
    };
  }, [conversationId, fetchMessages, subscribeToChannel]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim()) return;

    try {
      setSending(true);
      const response = await messageAPI.sendMessage({
        conversation_id: conversationId,
        body: newMessage.trim(),
      });
      
      // Add message to local state immediately for better UX
      setMessages(prev => [...prev, response.data]);
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSending(false);
    }
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  if (!conversationId) {
    return (
      <div className="message-thread">
        <div className="no-conversation-selected">
          <h3>Select a conversation to start messaging</h3>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="message-thread">
        <div className="loading-messages">Loading messages...</div>
      </div>
    );
  }

  return (
    <div className="message-thread">
      <div className="messages-container">
        {messages.length === 0 ? (
          <div className="no-messages">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`message ${message.sender_id === currentUserId ? 'sent' : 'received'}`}
            >
              <div className="message-content">
                <div className="message-body">{message.body}</div>
                <div className="message-time">
                  {message.sender.name} • {formatTime(message.created_at)}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="message-input-form">
        <div className="message-input-container">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="message-input"
            disabled={sending}
          />
          <button
            type="submit"
            disabled={sending || !newMessage.trim()}
            className="send-button"
          >
            {sending ? 'Sending...' : 'Send'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default MessageThread;
