import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  User,
  ShoppingCart,
  Plus,
  LayoutDashboard,
  Package,
  Star,
  DollarSign,
  Sparkles,
  MessageCircle,
  X,
  Send,
  LogOut,
} from 'lucide-react'

// Unsplash high-res artisanal imagery
const HERO_IMAGE = 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1920&q=80'
const PRODUCTS = [
  { id: 1, name: 'Hand-thrown Ceramic Vase', price: 89, image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=600&q=80' },
  { id: 2, name: 'Organic Beeswax Candles', price: 34, image: 'https://images.unsplash.com/photo-1602874801006-4e411e29d3ad?w=600&q=80' },
  { id: 3, name: 'Linen Table Runner', price: 72, image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80' },
  { id: 4, name: 'Stoneware Mug Set', price: 56, image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600&q=80' },
  { id: 5, name: 'Wooden Cutting Board', price: 95, image: 'https://images.unsplash.com/photo-1595526114035-0d4edce2d762?w=600&q=80' },
  { id: 6, name: 'Hand-dyed Silk Scarf', price: 128, image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=80' },
]

const MOCK_AI_COPY = `Handcrafted with care in small batches. Each piece tells a story of tradition and modern sensibility. Perfect for the conscious home—sustainably sourced materials, timeless design. A thoughtful gift that lasts.`

export default function App() {
  const [view, setView] = useState('landing')
  const [cartCount, setCartCount] = useState(2)
  const [scrolled, setScrolled] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    if (view !== 'landing') return
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [view])
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [aiInput, setAiInput] = useState('')
  const [aiThinking, setAiThinking] = useState(false)
  const [aiOutput, setAiOutput] = useState('')
  const [chatOpen, setChatOpen] = useState(false)
  const [chatMessage, setChatMessage] = useState('')
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', text: 'How can I help you find local goods today?' },
  ])

  const handleLogin = (e) => {
    e.preventDefault()
    const email = loginEmail.trim().toLowerCase()
    if (email === 'vendor@email.com') setView('vendor')
    else setView('buyer')
    setLoginEmail('')
    setLoginPassword('')
  }

  const handleGenerateCopy = () => {
    if (!aiInput.trim()) return
    setAiOutput('')
    setAiThinking(true)
    setTimeout(() => {
      setAiThinking(false)
      setAiOutput(MOCK_AI_COPY)
    }, 1000)
  }

  const sendChatMessage = () => {
    if (!chatMessage.trim()) return
    setChatMessages((prev) => [...prev, { role: 'user', text: chatMessage }])
    setChatMessage('')
    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        { role: 'assistant', text: "I'd be happy to help you explore our local makers. Try browsing Collections or use the search above." },
      ])
    }, 600)
  }

  const addToCart = () => setCartCount((c) => c + 1)

  return (
    <div className="min-h-screen bg-neutral-50 font-sans text-neutral-800 antialiased">
      <AnimatePresence mode="wait">
        {view === 'landing' && (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen"
          >
            {/* Sticky Header — solid when scrolled */}
            <header
              className={`sticky top-0 z-50 border-b transition-all duration-300 ${
                scrolled
                  ? 'border-neutral-100 bg-white/95 backdrop-blur-sm'
                  : 'border-transparent bg-gradient-to-b from-black/25 to-transparent'
              }`}
            >
              <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-6">
                <button
                  onClick={() => setView('landing')}
                  className={`font-serif text-xl font-semibold tracking-tight ${
                    scrolled ? 'text-black hover:opacity-80' : 'text-white drop-shadow-sm'
                  }`}
                >
                  Neighbourgoods.co
                </button>
                <nav className="hidden items-center gap-8 md:flex">
                  <a href="#" className={`text-sm font-medium ${scrolled ? 'text-neutral-600 hover:text-black' : 'text-white/90 hover:text-white'}`}>Shop</a>
                  <a href="#" className={`text-sm font-medium ${scrolled ? 'text-neutral-600 hover:text-black' : 'text-white/90 hover:text-white'}`}>Collections</a>
                  <a href="#" className={`text-sm font-medium ${scrolled ? 'text-neutral-600 hover:text-black' : 'text-white/90 hover:text-white'}`}>Makers</a>
                  <a href="#" className={`text-sm font-medium ${scrolled ? 'text-neutral-600 hover:text-black' : 'text-white/90 hover:text-white'}`}>About</a>
                </nav>
                <div className="flex flex-1 items-center justify-end gap-4 md:max-w-xs">
                  <div className="relative flex-1">
                    <Search className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${scrolled ? 'text-neutral-400' : 'text-white/70'}`} />
                    <input
                      type="search"
                      placeholder="Search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className={`w-full rounded-2xl py-2 pl-10 pr-4 text-sm outline-none transition ${
                        scrolled
                          ? 'border border-neutral-100 bg-neutral-50 text-neutral-800 placeholder:text-neutral-400 focus:border-emerald-soft focus:ring-1 focus:ring-emerald-soft'
                          : 'border border-white/20 bg-white/10 text-white placeholder:text-white/60 focus:border-white/40 focus:bg-white/15'
                      }`}
                    />
                  </div>
                  <button
                    onClick={() => setView('login')}
                    className={`rounded-full p-2 ${scrolled ? 'text-neutral-600 hover:bg-neutral-100' : 'text-white/90 hover:bg-white/10 hover:text-white'}`}
                    aria-label="Account"
                  >
                    <User className="h-5 w-5" />
                  </button>
                  <button
                    className={`relative rounded-full p-2 ${scrolled ? 'text-neutral-600 hover:bg-neutral-100' : 'text-white/90 hover:bg-white/10 hover:text-white'}`}
                    aria-label="Cart"
                    onClick={() => setView('buyer')}
                  >
                    <ShoppingCart className="h-5 w-5" />
                    <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-soft text-xs font-semibold text-white">
                      {cartCount}
                    </span>
                  </button>
                </div>
              </div>
            </header>

            {/* Full-bleed hero — scales subtly on hover */}
            <section className="relative w-full overflow-hidden border-b border-neutral-100">
              <motion.div
                className="relative aspect-[21/9] w-full overflow-hidden bg-neutral-100"
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.4 }}
              >
                <img
                  src={HERO_IMAGE}
                  alt="Artisanal goods"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12">
                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="font-serif text-4xl font-semibold text-white md:text-5xl lg:text-6xl"
                  >
                    Crafted locally.
                  </motion.h1>
                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                    className="mt-2 max-w-xl text-lg text-white/90"
                  >
                    Discover one-of-a-kind pieces from makers in your neighbourhood.
                  </motion.p>
                  <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    onClick={() => setView('buyer')}
                    className="mt-6 rounded-2xl bg-black px-6 py-3 font-medium text-white transition hover:bg-neutral-800"
                  >
                    Shop now
                  </motion.button>
                </div>
              </motion.div>
            </section>

            {/* Horizontal Collections */}
            <section className="border-b border-neutral-100 bg-white px-6 py-12">
              <div className="mx-auto max-w-7xl">
                <h2 className="font-serif text-2xl font-semibold text-black md:text-3xl">Curated collections</h2>
                <p className="mt-1 text-neutral-500">Scroll to explore</p>
                <div className="mt-8 flex gap-6 overflow-x-auto pb-4 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-neutral-200">
                  {PRODUCTS.map((product, i) => (
                    <ProductCard key={product.id} product={product} index={i} onAdd={addToCart} />
                  ))}
                </div>
              </div>
            </section>

            <footer className="border-t border-neutral-100 py-12 text-center text-sm text-neutral-500">
              Neighbourgoods.co — Artisanal marketplace. Use vendor@email.com to open vendor dashboard.
            </footer>
          </motion.div>
        )}

        {view === 'login' && (
          <motion.div
            key="login"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex min-h-screen items-center justify-center bg-neutral-50 px-6"
          >
            <div className="w-full max-w-md">
              <button
                onClick={() => setView('landing')}
                className="mb-8 text-sm font-medium text-neutral-500 hover:text-black"
              >
                ← Back
              </button>
              <div className="rounded-3xl border border-neutral-100 bg-white p-8 shadow-sm">
                <h1 className="font-serif text-2xl font-semibold text-black">Welcome back</h1>
                <p className="mt-1 text-neutral-500">Sign in to your account</p>
                <form onSubmit={handleLogin} className="mt-8 space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700">Email</label>
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="you@email.com"
                      required
                      className="mt-1.5 w-full rounded-2xl border border-neutral-100 bg-neutral-50 px-4 py-3 text-neutral-800 outline-none transition focus:border-emerald-soft focus:ring-1 focus:ring-emerald-soft"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-700">Password</label>
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="mt-1.5 w-full rounded-2xl border border-neutral-100 bg-neutral-50 px-4 py-3 text-neutral-800 outline-none transition focus:border-emerald-soft focus:ring-1 focus:ring-emerald-soft"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-2xl bg-black py-3 font-medium text-white transition hover:bg-neutral-800"
                  >
                    Sign in
                  </button>
                </form>
                <p className="mt-6 text-center text-xs text-neutral-400">
                  Demo: vendor@email.com → Vendor dashboard. Any other email → Buyer home.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {view === 'vendor' && (
          <motion.div
            key="vendor"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex min-h-screen"
          >
            {/* Dark Sidebar */}
            <aside className="flex w-64 flex-shrink-0 flex-col border-r border-neutral-200 bg-neutral-900 text-white">
              <div className="border-b border-neutral-700 p-6">
                <span className="font-serif text-lg font-semibold">Neighbourgoods.co</span>
                <p className="mt-0.5 text-xs text-neutral-400">Vendor dashboard</p>
              </div>
              <nav className="flex-1 space-y-0.5 p-4">
                <NavItem icon={LayoutDashboard} label="Dashboard" active />
                <NavItem icon={Package} label="Products" />
                <NavItem icon={DollarSign} label="Orders" />
                <NavItem icon={Star} label="Reviews" />
              </nav>
              <div className="border-t border-neutral-700 p-4">
                <button
                  onClick={() => setView('landing')}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-neutral-400 hover:bg-neutral-800 hover:text-white"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            </aside>

            {/* Main content */}
            <main className="flex-1 overflow-auto bg-neutral-50 p-8">
              <div className="mx-auto max-w-5xl">
                <h1 className="font-serif text-2xl font-semibold text-black">Dashboard</h1>
                <p className="mt-1 text-neutral-500">Overview of your store</p>

                {/* Stats */}
                <div className="mt-8 grid gap-6 sm:grid-cols-3">
                  <StatCard title="Revenue" value="$12,450" icon={DollarSign} />
                  <StatCard title="Orders" value="184" icon={Package} />
                  <StatCard title="Ratings" value="4.9" icon={Star} />
                </div>

                {/* AI Product Description Generator */}
                <div className="mt-10 rounded-3xl border border-neutral-100 bg-white p-8">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-emerald-soft" />
                    <h2 className="font-serif text-xl font-semibold text-black">Product Description Generator</h2>
                  </div>
                  <p className="mt-1 text-sm text-neutral-500">Powered by Gemini — draft artisanal product copy.</p>
                  <div className="mt-6 flex gap-3">
                    <input
                      type="text"
                      value={aiInput}
                      onChange={(e) => setAiInput(e.target.value)}
                      placeholder="e.g. Handmade ceramic vase, olive green"
                      className="flex-1 rounded-2xl border border-neutral-100 bg-neutral-50 px-4 py-3 text-neutral-800 outline-none transition focus:border-emerald-soft focus:ring-1 focus:ring-emerald-soft"
                    />
                    <button
                      onClick={handleGenerateCopy}
                      disabled={aiThinking || !aiInput.trim()}
                      className="rounded-2xl bg-emerald-soft px-6 py-3 font-medium text-white transition hover:bg-emerald-forest disabled:opacity-50"
                    >
                      {aiThinking ? 'Thinking...' : 'Generate'}
                    </button>
                  </div>
                  {aiThinking && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="mt-4 text-sm italic text-neutral-500"
                    >
                      Thinking...
                    </motion.p>
                  )}
                  {aiOutput && !aiThinking && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 rounded-2xl border border-neutral-100 bg-neutral-50 p-4 text-sm text-neutral-700"
                    >
                      {aiOutput}
                    </motion.div>
                  )}
                </div>
              </div>
            </main>

            {/* NG Assistant — floating chat with enter/exit animation */}
            <NGAssistant
              open={chatOpen}
              onClose={() => setChatOpen(false)}
              messages={chatMessages}
              input={chatMessage}
              onInputChange={setChatMessage}
              onSend={sendChatMessage}
            />
            {!chatOpen && (
              <motion.button
                onClick={() => setChatOpen(true)}
                className="fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full bg-emerald-soft px-5 py-3 font-medium text-white shadow-lg transition hover:bg-emerald-forest"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                aria-label="Open NG Assistant"
              >
                <MessageCircle className="h-5 w-5" />
                NG Assistant
              </motion.button>
            )}
          </motion.div>
        )}

        {view === 'buyer' && (
          <motion.div
            key="buyer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen"
          >
            <header className="sticky top-0 z-50 border-b border-neutral-100 bg-white/95 backdrop-blur-sm">
              <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-6">
                <button onClick={() => setView('landing')} className="font-serif text-xl font-semibold tracking-tight text-black hover:opacity-80">
                  Neighbourgoods.co
                </button>
                <nav className="hidden items-center gap-8 md:flex">
                  <a href="#" className="text-sm font-medium text-neutral-600 hover:text-black">Shop</a>
                  <a href="#" className="text-sm font-medium text-neutral-600 hover:text-black">Collections</a>
                </nav>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                    <input
                      type="search"
                      placeholder="Search"
                      className="w-48 rounded-2xl border border-neutral-100 bg-neutral-50 py-2 pl-10 pr-4 text-sm outline-none focus:border-emerald-soft"
                    />
                  </div>
                  <button className="relative rounded-full p-2 text-neutral-600 hover:bg-neutral-100">
                    <ShoppingCart className="h-5 w-5" />
                    <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-soft text-xs font-semibold text-white">
                      {cartCount}
                    </span>
                  </button>
                  <button onClick={() => setView('login')} className="rounded-full p-2 text-neutral-600 hover:bg-neutral-100">
                    <User className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </header>
            <main className="mx-auto max-w-7xl px-6 py-12">
              <h1 className="font-serif text-3xl font-semibold text-black">Shop local</h1>
              <p className="mt-1 text-neutral-500">Customer homepage — browse and add to cart.</p>
              <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {PRODUCTS.map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} onAdd={addToCart} />
                ))}
              </div>
            </main>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function NavItem({ icon: Icon, label, active }) {
  return (
    <a
      href="#"
      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
        active ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:bg-neutral-800 hover:text-white'
      }`}
    >
      <Icon className="h-4 w-4" />
      {label}
    </a>
  )
}

function StatCard({ title, value, icon: Icon }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-neutral-100 bg-white p-6"
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-neutral-500">{title}</span>
        <Icon className="h-5 w-5 text-emerald-soft" />
      </div>
      <p className="mt-2 font-serif text-2xl font-semibold text-black">{value}</p>
    </motion.div>
  )
}

function ProductCard({ product, index, onAdd }) {
  const [hover, setHover] = useState(false)
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="group relative flex min-w-[280px] max-w-[320px] flex-shrink-0 flex-col overflow-hidden rounded-3xl border border-neutral-100 bg-white transition hover:shadow-md"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-neutral-100">
        <img src={product.image} alt={product.name} className="h-full w-full object-cover transition group-hover:scale-105" />
        <AnimatePresence>
          {hover && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={onAdd}
              className="absolute bottom-4 right-4 flex h-12 w-12 items-center justify-center rounded-full bg-white text-black shadow-lg transition hover:bg-neutral-50"
              aria-label="Add to cart"
            >
              <Plus className="h-5 w-5" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-medium text-neutral-900">{product.name}</h3>
        <p className="mt-1 font-serif text-lg font-semibold text-black">${product.price}</p>
      </div>
    </motion.article>
  )
}

function NGAssistant({ open, onClose, messages, input, onInputChange, onSend }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="ng-assistant-panel"
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.96 }}
          transition={{ duration: 0.2 }}
          className="fixed bottom-24 right-6 z-50 flex w-full max-w-md flex-col overflow-hidden rounded-3xl border border-neutral-100 bg-white shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-neutral-100 bg-neutral-50 px-5 py-4">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-emerald-soft" />
              <span className="font-semibold text-black">NG Assistant</span>
            </div>
            <button onClick={onClose} className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-200 hover:text-black">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="max-h-80 space-y-4 overflow-y-auto p-4">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                    m.role === 'user'
                      ? 'bg-emerald-soft text-white'
                      : 'bg-neutral-100 text-neutral-800'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-2 border-t border-neutral-100 p-4">
            <input
              type="text"
              value={input}
              onChange={(e) => onInputChange(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onSend()}
              placeholder="Type a message..."
              className="flex-1 rounded-2xl border border-neutral-100 bg-neutral-50 px-4 py-3 text-sm outline-none focus:border-emerald-soft focus:ring-1 focus:ring-emerald-soft"
            />
            <button
              onClick={onSend}
              className="rounded-2xl bg-emerald-soft p-3 text-white transition hover:bg-emerald-forest"
              aria-label="Send"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
