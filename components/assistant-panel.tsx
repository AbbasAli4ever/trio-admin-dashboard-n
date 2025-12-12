"use client";

import { useState, useEffect } from "react";
import { X, Maximize2, Minimize2, Sparkles, ExternalLink } from "lucide-react";

interface AssistantPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Message {
  id: string;
  content: string;
  sender: "user" | "assistant";
  timestamp: Date;
}

const setupGuideItems = [
  { id: 1, label: "Add your first product", completed: false },
  { id: 2, label: "Configure inventory tracking", completed: false },
  { id: 3, label: "Set up payment methods", completed: false },
  { id: 4, label: "Configure shipping rates", completed: false },
  { id: 5, label: "Customize store branding", completed: false },
];

const quickSuggestions = [
  "What's new?",
  "How do I create an order?",
  "How to manage inventory?",
  "Setup payment methods",
];

export function AssistantPanel({ isOpen, onClose }: AssistantPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  // Handle visibility with delay for closing animation
  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
    } else {
      // Delay hiding to allow close animation
      const timer = setTimeout(() => setIsVisible(false), 500);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");

    // Simulate assistant response
    setTimeout(() => {
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: "I understand you need help with that. Let me assist you with your query about " + inputValue,
        sender: "assistant",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    }, 1000);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputValue(suggestion);
  };

  if (!isVisible) return null;

  return (
    <div
      className={`h-full bg-white border-l border-gray-200 shadow-xl flex flex-col rounded-tl-lg overflow-hidden transition-transform duration-500 ease-in-out ${
        isExpanded ? "w-full" : "w-full"
      } ${isOpen ? "translate-x-0" : "translate-x-full"}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-white flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" strokeWidth={2} />
          </div>
          <span className="text-sm font-medium text-gray-900">New conversation</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => window.open('/help', '_blank')}
            className="p-2 hover:bg-gray-100 rounded transition-colors"
            aria-label="Open in new window"
          >
            <ExternalLink className="w-4 h-4 text-gray-600" />
          </button>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 hover:bg-gray-100 rounded transition-colors"
            aria-label={isExpanded ? "Minimize" : "Maximize"}
          >
            {isExpanded ? (
              <Minimize2 className="w-4 h-4 text-gray-600" />
            ) : (
              <Maximize2 className="w-4 h-4 text-gray-600" />
            )}
          </button>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto assistant-scroll">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col">
            {/* Assistant Avatar and Greeting */}
            <div className="flex flex-col items-center justify-center pt-12 pb-6">
              <div className="w-20 h-20 bg-purple-600 rounded-full flex items-center justify-center mb-4">
                <Sparkles className="w-10 h-10 text-white" strokeWidth={2} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-1">Hey M Zaeem</h3>
              <p className="text-base text-gray-600">How can I help?</p>
            </div>

            {/* Quick Suggestions */}
            <div className="px-4 pb-4">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-purple-600" strokeWidth={2} />
                <span className="text-xs font-medium text-purple-600">What&apos;s new?</span>
              </div>
            </div>

            {/* Setup Guide */}
            <div className="px-4 pb-6">
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg p-4 border border-blue-100">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-semibold text-gray-900">Setup guide (0/6)</h4>
                  <div className="flex items-center gap-2">
                    <div className="relative w-12 h-12">
                      <svg className="w-12 h-12 transform -rotate-90" viewBox="0 0 48 48">
                        <circle
                          cx="24"
                          cy="24"
                          r="20"
                          stroke="#e0e7ff"
                          strokeWidth="3"
                          fill="none"
                        />
                        <circle
                          cx="24"
                          cy="24"
                          r="20"
                          stroke="#3b82f6"
                          strokeWidth="3"
                          fill="none"
                          strokeDasharray="125.6"
                          strokeDashoffset="125.6"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                    <div className="bg-gradient-to-br from-blue-400 to-cyan-400 rounded-lg p-1.5">
                      <Sparkles className="w-4 h-4 text-white" strokeWidth={2} />
                    </div>
                  </div>
                </div>
                <div className="space-y-2.5">
                  {setupGuideItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-2.5 text-sm text-gray-700"
                    >
                      <div className="w-5 h-5 rounded-full border-2 border-gray-300 bg-white flex-shrink-0"></div>
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="px-4 pb-6">
              <div className="grid grid-cols-2 gap-2">
                {quickSuggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="px-3 py-2 text-xs text-left bg-white hover:bg-gray-50 border border-gray-200 rounded-lg text-gray-700 transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-4 py-2.5 ${
                    message.sender === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-900"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 bg-white flex-shrink-0">
        <div className="p-4">
          <div className="flex items-end gap-2 bg-gray-50 rounded-lg border border-gray-200 p-2">
            <div className="flex-1 relative">
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Ask anything..."
                className="w-full px-2 py-1 bg-transparent text-sm text-gray-900 placeholder-gray-400 focus:outline-none resize-none"
                rows={1}
                style={{ minHeight: "28px", maxHeight: "120px" }}
              />
            </div>
            <div className="flex items-center gap-1">
              <button
                className="p-1.5 hover:bg-gray-200 rounded transition-colors"
                aria-label="Mention"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-gray-500">
                  <path d="M8 14c3.314 0 6-2.686 6-6s-2.686-6-6-6-6 2.686-6 6c0 1.657.672 3.157 1.757 4.243" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  <path d="M8 10.5c1.381 0 2.5-1.119 2.5-2.5V6c0-1.381-1.119-2.5-2.5-2.5S5.5 4.619 5.5 6v2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
              <button
                className="p-1.5 hover:bg-gray-200 rounded transition-colors"
                aria-label="AI assist"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-gray-500">
                  <path d="M8 2v2M8 12v2M2 8h2M12 8h2M3.5 3.5l1.5 1.5M11 11l1.5 1.5M12.5 3.5L11 5M5 11l-1.5 1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
              <button
                className="p-1.5 hover:bg-gray-200 rounded transition-colors"
                aria-label="Attach"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-gray-500">
                  <path d="M10.5 3.5L5.5 8.5c-.552.552-.552 1.448 0 2s1.448.552 2 0l5-5c.828-.828.828-2.172 0-3s-2.172-.828-3 0l-5 5c-1.105 1.105-1.105 2.895 0 4s2.895 1.105 4 0l5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
              <button
                className="p-1.5 hover:bg-gray-200 rounded transition-colors"
                aria-label="Voice input"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-gray-500">
                  <rect x="6" y="2" width="4" height="7" rx="2" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M3.5 8c0 2.485 2.015 4.5 4.5 4.5s4.5-2.015 4.5-4.5M8 12.5V14M5 14h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
