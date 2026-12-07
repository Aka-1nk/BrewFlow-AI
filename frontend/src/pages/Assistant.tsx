
import { useState, type FormEvent } from "react";
import {
    Bot,
    Send,
    Sparkles,
    User,
    RotateCcw,
} from "lucide-react";

import { sendChatMessage } from "../services/api";

interface Message {
    id: number;
    role: "user" | "assistant";
    content: string;
}

const suggestions = [
    "Which products need restocking?",
    "What is my total inventory value?",
    "How many units are currently available?",
    "Recommend a restocking strategy.",
];

function Assistant() {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: 1,
            role: "assistant",
            content:
                "Hello! I'm BrewFlow AI, your inventory intelligence assistant. I can help you understand your stock levels, identify products that need restocking, and provide inventory recommendations. What would you like to know?",
        },
    ]);

    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);

    const sendMessage = async (question: string) => {
        const trimmedQuestion = question.trim();

        if (!trimmedQuestion || loading) return;

        const userMessage: Message = {
            id: Date.now(),
            role: "user",
            content: trimmedQuestion,
        };

        setMessages((previous) => [...previous, userMessage]);
        setInput("");
        setLoading(true);

        try {
            const response = await sendChatMessage(trimmedQuestion);

            const assistantMessage: Message = {
                id: Date.now() + 1,
                role: "assistant",
                content: response.data.answer,
            };

            setMessages((previous) => [
                ...previous,
                assistantMessage,
            ]);
        } catch (error) {
            console.error("AI Assistant error:", error);

            setMessages((previous) => [
                ...previous,
                {
                    id: Date.now() + 1,
                    role: "assistant",
                    content:
                        "I'm sorry, I couldn't process your request. Please check your connection and try again.",
                },
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        sendMessage(input);
    };

    const resetConversation = () => {
        if (loading) return;

        setMessages([
            {
                id: Date.now(),
                role: "assistant",
                content:
                    "Conversation cleared! What would you like to know about your inventory?",
            },
        ]);

        setInput("");
    };

    return (
        <main className="dashboard assistant-page">
            <header className="dashboard-header">
                <div>
                    <p className="eyebrow">
                        WORKSPACE / AI ASSISTANT
                    </p>
                    <h1>AI Assistant</h1>
                    <p className="subtitle">
                        Your intelligent partner for inventory decisions.
                    </p>
                </div>

                <button
                    className="secondary-button"
                    onClick={resetConversation}
                    disabled={loading}
                >
                    <RotateCcw size={16} />
                    New conversation
                </button>
            </header>

            <section className="assistant-container">
                <div className="assistant-heading">
                    <div className="assistant-avatar">
                        <Bot size={23} />
                    </div>

                    <div>
                        <h3>BrewFlow AI</h3>
                        <span>
                            <span className="assistant-status-dot"></span>
                            Inventory assistant
                        </span>
                    </div>
                </div>

                <div className="chat-messages">
                    {messages.map((message) => (
                        <div
                            key={message.id}
                            className={`chat-message ${message.role}`}
                        >
                            <div className="message-avatar">
                                {message.role === "assistant" ? (
                                    <Bot size={18} />
                                ) : (
                                    <User size={18} />
                                )}
                            </div>

                            <div className="message-content">
                                <span className="message-sender">
                                    {message.role === "assistant"
                                        ? "BrewFlow AI"
                                        : "You"}
                                </span>

                                <p>{message.content}</p>
                            </div>
                        </div>
                    ))}

                    {loading && (
                        <div className="chat-message assistant">
                            <div className="message-avatar">
                                <Bot size={18} />
                            </div>

                            <div className="message-content">
                                <span className="message-sender">
                                    BrewFlow AI
                                </span>
                                <p className="typing-indicator">
                                    Analyzing your inventory...
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {messages.length === 1 && (
                    <div className="suggestion-section">
                        <div className="suggestion-title">
                            <Sparkles size={17} />
                            <span>Suggested questions</span>
                        </div>

                        <div className="suggestion-list">
                            {suggestions.map((suggestion) => (
                                <button
                                    key={suggestion}
                                    className="suggestion-button"
                                    onClick={() => sendMessage(suggestion)}
                                    disabled={loading}
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                <form
                    className="chat-input-area"
                    onSubmit={handleSubmit}
                >
                    <input
                        type="text"
                        placeholder="Ask anything about your inventory..."
                        value={input}
                        onChange={(event) =>
                            setInput(event.target.value)
                        }
                        disabled={loading}
                    />

                    <button
                        type="submit"
                        className="send-button"
                        disabled={loading || !input.trim()}
                        aria-label="Send message"
                    >
                        <Send size={18} />
                    </button>
                </form>

                <p className="assistant-disclaimer">
                    AI responses are generated using your available inventory data.
                    Always verify important operational decisions.
                </p>
            </section>
        </main>
    );
}

export default Assistant;
