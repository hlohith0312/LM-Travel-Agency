import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import { FaRobot, FaPaperPlane, FaMapMarkerAlt, FaClock, FaRupeeSign, FaTrash, FaDownload } from 'react-icons/fa'
import toast from 'react-hot-toast'

const QUICK_PROMPTS = [
  '7-day Rajasthan heritage tour for 2 people with ₹50,000 budget',
  'Best places to visit in Kerala in December for honeymoon',
  '5-day Ladakh bike trip for 4 friends in July',
  'Budget backpacker trip to Goa under ₹15,000',
  'Family vacation to Andaman for 4 people in February',
  'Weekend getaway from Mumbai within ₹10,000',
]

function TypingDots() {
  return (
    <div className="flex gap-1 items-center py-2 px-1">
      {[0,1,2].map(i => (
        <div key={i} className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
      ))}
    </div>
  )
}

function MessageBubble({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'} mb-4`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
        isUser ? 'bg-primary text-white' : 'bg-gradient-to-br from-accent to-blue-600 text-white'
      }`}>
        {isUser ? '👤' : <FaRobot />}
      </div>
      <div className={`max-w-[85%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div className={`rounded-2xl px-5 py-3.5 text-sm leading-relaxed whitespace-pre-wrap shadow-md ${
          isUser
            ? 'bg-gradient-to-r from-primary to-blue-700 text-white rounded-tr-sm'
            : 'bg-white border text-gray-800 rounded-tl-sm border-l-4 border-l-accent'
        }`}>
          {msg.content}
        </div>
        <span className="text-xs text-gray-400 mt-0.5">{new Date(msg.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
    </div>
  )
}

export default function AIPlanner() {
  const { isAuthenticated, user } = useAuth()
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hello! 👋 I'm your LM Travel AI assistant!\n\nI can help you with:\n✈️ Custom itineraries for any destination\n💰 Budget planning & cost breakdowns\n📅 Best time to visit recommendations\n🏨 Hotel & activity suggestions\n\nWhat's your dream trip? Tell me your destination, budget, and duration!`,
      timestamp: new Date().toISOString(),
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [selectedTab, setSelectedTab] = useState('chat')
  const messagesContainerRef = useRef(null)

  const [itineraryForm, setItineraryForm] = useState({
    destination: '', duration: '', budget: '', travelers: '2', interests: '',
  })

  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages, loading])

  const sendChat = async (text) => {
    if (!text.trim() || loading) return
    const userMsg = { role: 'user', content: text, timestamp: new Date().toISOString() }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      // slice(1) removes the hardcoded welcome message to preserve alternating user/model roles
      const history = messages.slice(1).slice(-10).map(m => ({ role: m.role, content: m.content }))
      const res = await api.post('/ai/chat', { message: text, history })
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: res.data.reply || 'Sorry, I could not generate a response. Please try again.',
        timestamp: new Date().toISOString(),
      }])
    } catch (err) {
      toast.error(err.message || 'AI service unavailable. Check your GEMINI_API_KEY.')
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '⚠️ I\'m having trouble connecting right now. Please try again later.',
        timestamp: new Date().toISOString(),
      }])
    } finally {
      setLoading(false)
    }
  }

  const generateItinerary = async () => {
    if (!itineraryForm.destination || !itineraryForm.duration) {
      return toast.error('Please fill in destination and duration')
    }
    setSelectedTab('chat')
    const prompt = `Create a detailed day-by-day itinerary for a trip to ${itineraryForm.destination} for ${itineraryForm.duration} days with ${itineraryForm.travelers} travelers. Budget: ₹${itineraryForm.budget || 'moderate'}. Interests: ${itineraryForm.interests || 'general sightseeing'}. Include travel tips, accommodation suggestions, local food, and estimated daily costs in Indian Rupees.`
    await sendChat(prompt)
  }

  const clearChat = () => {
    setMessages([{
      role: 'assistant',
      content: '🔄 Chat cleared! How can I help you plan your next trip?',
      timestamp: new Date().toISOString(),
    }])
  }

  return (
    <div className="min-h-screen bg-light pt-16">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary via-blue-700 to-accent py-8">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-2xl shadow-lg">
              <FaRobot className="text-primary" />
            </div>
            <div className="text-left">
              <h1 className="text-white font-black text-2xl">AI Trip Planner</h1>
              <p className="text-blue-200 text-sm">Powered by LM Travel AI</p>
            </div>
          </div>
          <p className="text-blue-100 text-sm">Get personalized travel itineraries, budget plans, and local tips in seconds</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Tabs */}
        <div className="flex gap-2 mb-4">
          {[
            { id: 'chat', label: '💬 Chat' },
            { id: 'itinerary', label: '📅 Plan Trip' },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setSelectedTab(t.id)}
              className={`px-5 py-2 rounded-lg font-semibold text-sm transition-all ${
                selectedTab === t.id ? 'bg-primary text-white shadow-md' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {selectedTab === 'itinerary' && (
          <div className="card p-6 mb-4">
            <h2 className="font-bold text-dark text-lg mb-4">🗺️ Generate Custom Itinerary</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Destination *</label>
                <input
                  className="input-field"
                  placeholder="e.g. Goa, Kerala, Rajasthan, Bali"
                  value={itineraryForm.destination}
                  onChange={e => setItineraryForm(f => ({ ...f, destination: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Duration (days) *</label>
                <input
                  type="number"
                  className="input-field"
                  placeholder="e.g. 5"
                  min="1" max="30"
                  value={itineraryForm.duration}
                  onChange={e => setItineraryForm(f => ({ ...f, duration: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Total Budget (₹)</label>
                <input
                  type="number"
                  className="input-field"
                  placeholder="e.g. 25000"
                  value={itineraryForm.budget}
                  onChange={e => setItineraryForm(f => ({ ...f, budget: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Number of Travelers</label>
                <select className="input-field" value={itineraryForm.travelers} onChange={e => setItineraryForm(f => ({ ...f, travelers: e.target.value }))}>
                  {['1 (Solo)','2 (Couple)','3','4','5','6','Family (4+2)'].map(n => <option key={n}>{n}</option>)}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Interests / Preferences</label>
                <input
                  className="input-field"
                  placeholder="e.g. beaches, trekking, local food, history, adventure sports"
                  value={itineraryForm.interests}
                  onChange={e => setItineraryForm(f => ({ ...f, interests: e.target.value }))}
                />
              </div>
            </div>
            <button
              onClick={generateItinerary}
              disabled={loading}
              className="btn-primary flex items-center gap-2"
            >
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : '🚀'}
              Generate Itinerary
            </button>
          </div>
        )}

        {/* Chat area */}
        <div className="card flex flex-col" style={{ height: '60vh' }}>
          {/* Chat header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm font-semibold text-dark">AI Travel Assistant</span>
              <span className="text-xs text-gray-400">• Online</span>
            </div>
            <button onClick={clearChat} className="text-gray-400 hover:text-red-500 transition text-xs flex items-center gap-1">
              <FaTrash className="text-xs" /> Clear
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 scroll-smooth" ref={messagesContainerRef}>
            {messages.map((msg, i) => <MessageBubble key={i} msg={msg} />)}
            {loading && (
              <div className="flex gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent to-blue-600 flex items-center justify-center text-white flex-shrink-0">
                   <FaRobot className="text-sm" />
                </div>
                <div className="bg-white border text-gray-800 rounded-2xl rounded-tl-sm border-l-4 border-l-accent px-4 shadow-sm py-3">
                  <TypingDots />
                </div>
              </div>
            )}
          </div>

          {/* Quick prompts */}
          {messages.length <= 1 && (
            <div className="px-4 pb-2 flex-shrink-0">
              <p className="text-xs text-gray-400 mb-2">💡 Try these:</p>
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {QUICK_PROMPTS.map(p => (
                  <button
                    key={p}
                    onClick={() => sendChat(p)}
                    className="flex-shrink-0 text-xs bg-blue-50 text-primary border border-blue-200 px-3 py-1.5 rounded-full hover:bg-blue-100 transition whitespace-nowrap"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="p-4 border-t border-gray-100">
            <form
              onSubmit={e => { e.preventDefault(); sendChat(input) }}
              className="flex gap-2"
            >
              <input
                className="input-field flex-1 text-sm"
                placeholder="Ask me anything about your trip..."
                value={input}
                onChange={e => setInput(e.target.value)}
                disabled={loading}
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="btn-primary px-4 py-2 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                <FaPaperPlane />
              </button>
            </form>
            <p className="text-xs text-gray-400 mt-1.5 text-center">Powered by LM Travel AI • Responses may vary</p>
          </div>
        </div>
      </div>
      <div className="h-16 md:hidden" />
    </div>
  )
}
