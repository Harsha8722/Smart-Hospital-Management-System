import React from 'react';
import './ChatMessage.css';

const ChatMessage = ({ message, isBot }) => {
    return (
        <div className={`chat-message ${isBot ? 'bot-message' : 'user-message'} fade-in`}>
            <div className="message-avatar">
                {isBot ? '🤖' : '👤'}
            </div>
            <div className="message-content">
                <div className="message-bubble">
                    {typeof message === 'string' ? (
                        <p>{message}</p>
                    ) : (
                        <div>{message}</div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ChatMessage;
