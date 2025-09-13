import React, { useState, useEffect } from 'react';
import { Send, Users, Reply, X, Sparkles, Heart, Zap } from 'lucide-react';
import { Button } from './components/ui/button';
import { Progress } from './components/ui/progress';
import { Card, CardContent } from './components/ui/card';
import { Input } from './components/ui/input';
import { Avatar, AvatarFallback } from './components/ui/avatar';

// Sample quiz questions
const questions = [
  {
    question: "What's your ideal Friday night?",
    answers: [
      "Cozy gaming session with friends",
      "Exploring a new neighborhood", 
      "Reading a book by the fireplace",
      "Trying a new recipe at home"
    ]
  },
  {
    question: "How do you handle stress?",
    answers: [
      "Talk it out with close friends",
      "Take a long walk in nature",
      "Listen to calming music",
      "Work on a creative project"
    ]
  },
  {
    question: "What motivates you most?",
    answers: [
      "Building meaningful connections",
      "Learning something new",
      "Helping others succeed",
      "Creating something beautiful"
    ]
  },
  {
    question: "Your communication style is:",
    answers: [
      "Warm and encouraging",
      "Direct but kind",
      "Thoughtful and measured",
      "Playful and lighthearted"
    ]
  },
  {
    question: "In a group project, you:",
    answers: [
      "Make sure everyone feels included",
      "Focus on getting things done efficiently",
      "Research thoroughly before acting",
      "Bring creative ideas to the table"
    ]
  }
];

// Sample communities for matching
const communities = [
  {
    name: "The Wholesome Gamers Guild",
    description: "A supportive community of gamers who prioritize fun, friendship, and positive vibes over competition.",
    color: "from-purple-500 to-pink-500",
    emoji: "🎮"
  },
  {
    name: "Mindful Makers Collective",
    description: "Creative souls who find joy in crafting, building, and sharing their artistic journey with like-minded friends.",
    color: "from-green-500 to-teal-500",
    emoji: "🎨"
  },
  {
    name: "The Cozy Corner",
    description: "A warm space for introverts and book lovers who appreciate deep conversations and quiet companionship.",
    color: "from-orange-500 to-red-500",
    emoji: "📚"
  }
];

// Positive emoji reactions
const positiveEmojis = ['❤️', '👍', '😊', '🎉', '✨', '🔥'];

// Sample chat messages with reactions and threading support
const sampleMessages = [
  { 
    id: 1, 
    user: "System", 
    content: "Welcome to the bubble, Alex! 🎉", 
    isSystem: true, 
    timestamp: "2:34 PM",
    reactions: {},
    parentId: null,
    avatar: "S"
  },
  { 
    id: 2, 
    user: "Jordan", 
    content: "Hey, welcome! We were just talking about the new Stardew Valley update.", 
    isOwn: false, 
    timestamp: "2:35 PM",
    reactions: { '👍': ['Sam', 'Riley'] },
    parentId: null,
    avatar: "J"
  },
  { 
    id: 3, 
    user: "Sam", 
    content: "Perfect timing! I just started a new co-op farm if anyone wants to join 🌱", 
    isOwn: false, 
    timestamp: "2:36 PM",
    reactions: { '🎉': ['Jordan'], '❤️': ['You', 'Riley'] },
    parentId: null,
    avatar: "S"
  },
  { 
    id: 4, 
    user: "You", 
    content: "That sounds amazing! I'd love to join", 
    isOwn: true, 
    timestamp: "2:37 PM",
    reactions: { '😊': ['Sam', 'Jordan'] },
    parentId: 3,
    avatar: "Y"
  },
  { 
    id: 5, 
    user: "Riley", 
    content: "This community is the best! So welcoming 💙", 
    isOwn: false, 
    timestamp: "2:38 PM",
    reactions: { '❤️': ['You'], '✨': ['Jordan', 'Sam'] },
    parentId: null,
    avatar: "R"
  }
];

type ViewState = 'quiz' | 'loading' | 'result' | 'chat';

export default function VibeCheckApp() {
  const [currentView, setCurrentView] = useState<ViewState>('quiz');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [matchedCommunity, setMatchedCommunity] = useState(communities[0]);
  const [chatMessages, setChatMessages] = useState(sampleMessages);
  const [newMessage, setNewMessage] = useState('');
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [showReactions, setShowReactions] = useState<number | null>(null);

  const progress = ((currentQuestion + 1) / questions.length) * 100;

  const handleAnswer = (answer: string) => {
    const newAnswers = [...answers, answer];
    setAnswers(newAnswers);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      // Quiz completed, go to loading
      setCurrentView('loading');
      
      // Simulate matching algorithm
      setTimeout(() => {
        // Simple matching: pick community based on answer patterns
        const randomCommunity = communities[Math.floor(Math.random() * communities.length)];
        setMatchedCommunity(randomCommunity);
        setCurrentView('result');
      }, 3000);
    }
  };

  const enterBubble = () => {
    setCurrentView('chat');
  };

  const sendMessage = () => {
    if (newMessage.trim()) {
      const message = {
        id: chatMessages.length + 1,
        user: "You",
        content: newMessage,
        isOwn: true,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        reactions: {},
        parentId: replyingTo,
        avatar: "Y"
      };
      setChatMessages([...chatMessages, message]);
      setNewMessage('');
      setReplyingTo(null);
    }
  };

  const addReaction = (messageId: number, emoji: string) => {
    setChatMessages(prevMessages => 
      prevMessages.map(msg => {
        if (msg.id === messageId) {
          const reactions = { ...msg.reactions };
          if (reactions[emoji]) {
            // Remove reaction if already exists
            reactions[emoji] = reactions[emoji].filter(user => user !== 'You');
            if (reactions[emoji].length === 0) {
              delete reactions[emoji];
            }
          } else {
            // Add reaction
            reactions[emoji] = ['You'];
          }
          return { ...msg, reactions };
        }
        return msg;
      })
    );
    setShowReactions(null);
  };

  const startReply = (messageId: number) => {
    setReplyingTo(messageId);
  };

  const cancelReply = () => {
    setReplyingTo(null);
  };

  const getParentMessage = (parentId: number) => {
    return chatMessages.find(msg => msg.id === parentId);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
    if (e.key === 'Escape') {
      setReplyingTo(null);
      setShowReactions(null);
    }
  };

  // Close reaction picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (target && !target.closest('[data-reaction-picker]')) {
        setShowReactions(null);
      }
    };
    
    if (showReactions !== null) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [showReactions]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white font-['Inter',_sans-serif] relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-40 -left-40 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute -bottom-40 right-1/2 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      {/* Quiz View */}
      {currentView === 'quiz' && (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 transition-all duration-700 opacity-100 relative z-10">
          <div className="w-full max-w-2xl mx-auto">
            {/* Header */}
            <div className="text-center mb-16">
              <div className="flex items-center justify-center gap-3 mb-6">
                <Sparkles className="w-8 h-8 text-yellow-400 animate-pulse" />
                <h1 className="text-6xl bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent animate-pulse">
                  Vibe Check
                </h1>
                <Sparkles className="w-8 h-8 text-yellow-400 animate-pulse" />
              </div>
              <p className="text-gray-300 text-xl">Find your community. Not the chaos.</p>
              <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto mt-4 rounded-full"></div>
            </div>

            {/* Progress Bar */}
            <div className="mb-12">
              <div className="relative">
                <div className="w-full bg-slate-800/50 backdrop-blur-sm rounded-full h-3 shadow-inner">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full transition-all duration-700 shadow-lg relative overflow-hidden"
                    style={{ width: `${progress}%` }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-400 mt-3 text-center">
                Question {currentQuestion + 1} of {questions.length}
              </p>
            </div>

            {/* Question Card */}
            <Card className="bg-slate-800/40 backdrop-blur-xl border-slate-700/50 mb-8 shadow-2xl relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-slate-800/20 to-slate-900/20"></div>
              <CardContent className="p-10 relative z-10">
                <h2 className="text-3xl text-center mb-10 text-slate-200">
                  {questions[currentQuestion].question}
                </h2>
                
                <div className="space-y-4">
                  {questions[currentQuestion].answers.map((answer, index) => (
                    <Button
                      key={index}
                      onClick={() => handleAnswer(answer)}
                      className="w-full p-6 text-left bg-slate-700/30 hover:bg-gradient-to-r hover:from-blue-600/80 hover:to-purple-600/80 border border-slate-600/50 hover:border-blue-500/50 transition-all duration-300 text-white rounded-xl backdrop-blur-sm shadow-lg hover:shadow-xl hover:scale-[1.02] group"
                      variant="outline"
                    >
                      <span className="flex items-center justify-between">
                        {answer}
                        <Zap className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      </span>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Loading View */}
      {currentView === 'loading' && (
        <div className="min-h-screen flex flex-col items-center justify-center transition-all duration-700 opacity-100 relative z-10">
          <div className="text-center">
            <div className="relative mb-12">
              <div className="w-20 h-20 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto"></div>
              <div className="absolute inset-0 w-20 h-20 border-4 border-purple-500/30 border-b-purple-500 rounded-full animate-spin mx-auto" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
              <Sparkles className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-yellow-400 animate-pulse" />
            </div>
            <h2 className="text-3xl bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-4">
              Finding your vibe...
            </h2>
            <p className="text-gray-400 animate-pulse">Analyzing your responses and matching with perfect communities</p>
          </div>
        </div>
      )}

      {/* Result View */}
      {currentView === 'result' && (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 transition-all duration-700 opacity-100 relative z-10">
          <div className="w-full max-w-3xl mx-auto text-center">
            <Card className="bg-slate-800/40 backdrop-blur-xl border-slate-700/50 shadow-2xl relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-slate-800/20 to-slate-900/20"></div>
              <CardContent className="p-16 relative z-10">
                <div className="flex items-center justify-center gap-3 mb-8">
                  <Heart className="w-8 h-8 text-pink-400 animate-pulse" />
                  <h2 className="text-2xl text-blue-400">We've found your bubble!</h2>
                  <Heart className="w-8 h-8 text-pink-400 animate-pulse" />
                </div>
                
                <div className="text-6xl mb-6">{matchedCommunity.emoji}</div>
                
                <h1 className={`text-5xl mb-8 bg-gradient-to-r ${matchedCommunity.color} bg-clip-text text-transparent`}>
                  {matchedCommunity.name}
                </h1>
                
                <p className="text-gray-300 text-xl mb-16 leading-relaxed max-w-2xl mx-auto">
                  {matchedCommunity.description}
                </p>
                
                <Button 
                  onClick={enterBubble}
                  className={`bg-gradient-to-r ${matchedCommunity.color} hover:shadow-xl text-white px-16 py-6 text-xl rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-lg relative overflow-hidden group`}
                >
                  <span className="relative z-10 flex items-center gap-3">
                    Enter Bubble
                    <Sparkles className="w-6 h-6 group-hover:animate-spin" />
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Chat View */}
      {currentView === 'chat' && (
        <div className="h-screen flex flex-col transition-all duration-700 opacity-100 relative z-10">
          {/* Chat Header */}
          <div className="bg-slate-800/50 backdrop-blur-xl border-b border-slate-700/50 px-6 py-5 relative">
            <div className="absolute inset-0 bg-gradient-to-r from-slate-800/20 to-slate-900/20"></div>
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="text-3xl">{matchedCommunity.emoji}</div>
                <div>
                  <h1 className={`text-xl bg-gradient-to-r ${matchedCommunity.color} bg-clip-text text-transparent`}>
                    {matchedCommunity.name}
                  </h1>
                  <div className="flex items-center text-sm text-gray-400">
                    <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                    <Users className="w-4 h-4 mr-1" />
                    5 Members Online
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-900/20">
            {chatMessages.map((message) => (
              <div key={message.id} className={`flex ${message.isOwn ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs lg:max-w-md ${
                  message.isSystem 
                    ? 'w-full max-w-md mx-auto' 
                    : ''
                }`}>
                  {/* Reply indicator */}
                  {message.parentId && (
                    <div className={`text-xs text-gray-400 mb-2 ml-2 ${message.isOwn ? 'text-right' : 'text-left'}`}>
                      <div className="inline-flex items-center gap-1 bg-slate-800/50 backdrop-blur-sm px-3 py-1 rounded-full">
                        <Reply className="w-3 h-3" />
                        Replying to {getParentMessage(message.parentId)?.user}
                      </div>
                    </div>
                  )}
                  
                  <div className="relative group">
                    <div className={`flex items-start gap-3 ${message.isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
                      {!message.isSystem && (
                        <Avatar className="w-8 h-8 border-2 border-slate-600">
                          <AvatarFallback className={`text-sm ${message.isOwn ? 'bg-blue-600' : 'bg-slate-600'}`}>
                            {message.avatar}
                          </AvatarFallback>
                        </Avatar>
                      )}
                      
                      <div className={`px-4 py-3 rounded-2xl shadow-lg backdrop-blur-sm ${
                        message.isSystem 
                          ? 'bg-slate-700/40 text-gray-300 text-center text-sm border border-slate-600/50' 
                          : message.isOwn 
                            ? `bg-gradient-to-r ${matchedCommunity.color} text-white shadow-xl` 
                            : 'bg-slate-700/50 text-white border border-slate-600/50'
                      }`}>
                        {!message.isSystem && !message.isOwn && (
                          <div className="text-xs text-gray-300 mb-1 font-medium">{message.user}</div>
                        )}
                        <div className="text-sm leading-relaxed">{message.content}</div>
                        {!message.isSystem && (
                          <div className="text-xs opacity-75 mt-2">{message.timestamp}</div>
                        )}
                      </div>
                    </div>

                    {/* Reactions */}
                    {Object.keys(message.reactions || {}).length > 0 && (
                      <div className={`flex flex-wrap gap-2 mt-3 ${message.isOwn ? 'justify-end' : 'justify-start'}`}>
                        {Object.entries(message.reactions || {}).map(([emoji, users]) => (
                          <button
                            key={emoji}
                            onClick={() => addReaction(message.id, emoji)}
                            className={`text-sm px-3 py-1 rounded-full border transition-all duration-200 backdrop-blur-sm ${
                              users.includes('You')
                                ? `bg-gradient-to-r ${matchedCommunity.color} border-transparent text-white shadow-lg`
                                : 'bg-slate-700/50 border-slate-600 text-gray-300 hover:border-slate-500 hover:bg-slate-600/50'
                            }`}
                          >
                            {emoji} {users.length}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Message Actions (shown on hover) */}
                    {!message.isSystem && (
                      <div className={`absolute top-0 ${message.isOwn ? 'left-0 -translate-x-full' : 'right-0 translate-x-full'} 
                        opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center gap-1 bg-slate-800/80 backdrop-blur-sm
                        rounded-lg p-2 shadow-xl border border-slate-700/50`}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowReactions(showReactions === message.id ? null : message.id);
                          }}
                          className="p-2 hover:bg-slate-700/50 rounded-lg text-sm transition-colors duration-200"
                          title="Add reaction"
                        >
                          😊
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            startReply(message.id);
                          }}
                          className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors duration-200"
                          title="Reply"
                        >
                          <Reply className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    {/* Reaction picker */}
                    {showReactions === message.id && (
                      <div 
                        data-reaction-picker
                        className={`absolute top-full mt-2 ${message.isOwn ? 'right-0' : 'left-0'} 
                        bg-slate-800/90 backdrop-blur-xl border border-slate-600/50 rounded-xl p-3 shadow-2xl z-20`}
                      >
                        <div className="flex gap-2">
                          {positiveEmojis.map(emoji => (
                            <button
                              key={emoji}
                              onClick={(e) => {
                                e.stopPropagation();
                                addReaction(message.id, emoji);
                              }}
                              className="p-3 hover:bg-slate-700/50 rounded-lg text-xl transition-all duration-200 hover:scale-110"
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Message Input */}
          <div className="bg-slate-800/50 backdrop-blur-xl border-t border-slate-700/50 p-6">
            {/* Reply preview */}
            {replyingTo && (
              <div className="mb-4 p-4 bg-slate-700/50 backdrop-blur-sm rounded-xl border-l-4 border-blue-500">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-400 font-medium">
                    Replying to {getParentMessage(replyingTo)?.user}
                  </span>
                  <button
                    onClick={cancelReply}
                    className="text-gray-400 hover:text-white transition-colors duration-200"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="text-sm text-gray-300 truncate">
                  {getParentMessage(replyingTo)?.content}
                </div>
              </div>
            )}
            
            <div className="flex gap-4">
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={replyingTo ? "Reply..." : "Type a message..."}
                className="flex-1 bg-slate-700/50 backdrop-blur-sm border-slate-600/50 text-white placeholder-gray-400 focus:border-blue-500/50 rounded-xl h-12 px-4"
              />
              <Button
                onClick={sendMessage}
                className={`bg-gradient-to-r ${matchedCommunity.color} hover:shadow-xl px-6 rounded-xl transition-all duration-300 hover:scale-105`}
              >
                <Send className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}