import React, { useState, useRef, useEffect } from 'react';
import { chatbotAPI } from '../services/api';
import ChatMessage from '../components/ChatMessage';
import './ChatbotPage.css';

const ChatbotPage = () => {
    const [messages, setMessages] = useState([
        {
            text: "👋 Hello! I'm your AI medical assistant. I can help you understand your symptoms and recommend the right doctor specialization. How are you feeling today?",
            isBot: true,
        },
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userMessage = input.trim();
        setInput('');
        setMessages((prev) => [...prev, { text: userMessage, isBot: false }]);
        setLoading(true);

        try {
            const response = await chatbotAPI.analyze({
                symptoms: userMessage,
                duration: 1,
                painLevel: 'medium',
            });

            const { analysis } = response.data;

            const botResponse = (
                <div>
                    <p><strong>{analysis.advice.message}</strong></p>

                    {analysis.advice.tips && (
                        <div>
                            <p><strong>Recommendations:</strong></p>
                            <ul>
                                {analysis.advice.tips.map((tip, idx) => (
                                    <li key={idx}>{tip}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {analysis.recommendedSpecializations && analysis.recommendedSpecializations.length > 0 && (
                        <div>
                            <p><strong>Recommended Specialists:</strong></p>
                            <ul>
                                {analysis.recommendedSpecializations.map((spec, idx) => (
                                    <li key={idx}>{spec}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {analysis.feeEstimates && analysis.feeEstimates.length > 0 && (
                        <div>
                            <p><strong>Consultation Fees:</strong></p>
                            {analysis.feeEstimates.map((fee, idx) => (
                                <div key={idx}>
                                    <p>{fee.specialization}: ₹{fee.range.min} - ₹{fee.range.max}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    <p style={{ marginTop: '1rem', fontSize: '0.875rem', opacity: 0.8 }}>
                        {analysis.advice.disclaimer}
                    </p>
                </div>
            );

            setMessages((prev) => [...prev, { text: botResponse, isBot: true }]);
        } catch (error) {
            console.error('Chatbot error:', error);
            setMessages((prev) => [
                ...prev,
                { text: "I'm sorry, I encountered an error. Please try again.", isBot: true },
            ]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="chatbot-page">
            <div className="container">
                <div className="chatbot-container fade-in">
                    <div className="chatbot-header">
                        <h1>🤖 AI Medical Assistant</h1>
                        <p>Get symptom guidance and doctor recommendations</p>
                    </div>

                    <div className="chatbot-messages">
                        {messages.map((msg, idx) => (
                            <ChatMessage key={idx} message={msg.text} isBot={msg.isBot} />
                        ))}
                        {loading && (
                            <div className="typing-indicator">
                                <div className="typing-dot"></div>
                                <div className="typing-dot"></div>
                                <div className="typing-dot"></div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <form onSubmit={handleSubmit} className="chatbot-input-form">
                        <input
                            type="text"
                            className="chatbot-input"
                            placeholder="Describe your symptoms..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            disabled={loading}
                        />
                        <button type="submit" className="chatbot-send-btn" disabled={loading || !input.trim()}>
                            📤 Send
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ChatbotPage;
