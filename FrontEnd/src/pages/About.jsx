import { FaRegBuilding, FaGlobeAsia, FaUsers, FaAward } from 'react-icons/fa'

export default function About() {
  return (
    <div className="min-h-screen bg-light pt-20 pb-20">
      
      {/* Hero */}
      <div className="relative bg-primary py-24 overflow-hidden mb-16">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1400')] opacity-20 bg-cover bg-center blend-overlay" />
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center text-white">
          <h1 className="text-4xl md:text-6xl font-black mb-6 drop-shadow-lg">We Make Travel <span className="text-secondary">Beautiful.</span></h1>
          <p className="text-xl text-blue-100 max-w-2xl mx-auto font-medium leading-relaxed">LM Travel Agency isn't just a booking site. We are an AI-powered travel companion dedicated to showing you the world with absolute ease.</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20 -mt-24 relative z-20">
          {[
            { icon: <FaGlobeAsia />, count: '750+', label: 'Destinations' },
            { icon: <FaUsers />, count: '2M+', label: 'Happy Travelers' },
            { icon: <FaRegBuilding />, count: '3000+', label: 'Hotel Partners' },
            { icon: <FaAward />, count: '#1', label: 'Agency in India' },
          ].map((stat, i) => (
            <div key={i} className="card p-6 text-center border border-gray-100 shadow-xl bg-white hover:-translate-y-2 transition-transform duration-300">
              <div className="text-4xl text-primary flex justify-center mb-3 opacity-80">{stat.icon}</div>
              <h3 className="text-3xl font-black text-dark mb-1">{stat.count}</h3>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Story Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center mb-20">
          <div>
            <h2 className="text-3xl font-black text-dark mb-6">Our Story</h2>
            <p className="text-gray-600 mb-4 leading-relaxed text-lg">Founded in 2025, LM Travel Agency emerged from a simple idea: booking a trip should be as joyful as the journey itself. We noticed that existing platforms were cluttered, confusing, and lacked personalization.</p>
            <p className="text-gray-600 leading-relaxed text-lg">By integrating modern design philosophies with state-of-the-art AI technology, we created a smart planner that actually understands your needs—whether you're a backpacker on a shoestring budget or looking for a luxury suite in the Maldives.</p>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-primary/10 rounded-3xl transform translate-x-4 translate-y-4" />
            <img src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800" className="relative rounded-3xl shadow-2xl object-cover h-[400px] w-full" alt="Travel Team" />
          </div>
        </div>

        {/* Mission Section */}
        <div className="bg-gradient-to-br from-blue-900 to-indigo-900 rounded-3xl p-10 md:p-16 text-center text-white shadow-2xl relative overflow-hidden">
          <div className="absolute -left-20 -top-20 w-64 h-64 bg-primary/30 rounded-full blur-3xl mix-blend-screen" />
          <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-secondary/30 rounded-full blur-3xl mix-blend-screen" />
          <h2 className="text-3xl font-black mb-6 relative z-10">Our Mission</h2>
          <p className="text-xl md:text-2xl font-light text-blue-100 max-w-3xl mx-auto leading-relaxed relative z-10">
            "To democratize travel by providing transparent pricing, personalized inspiration, and unparalleled customer service across the globe."
          </p>
        </div>

      </div>
    </div>
  )
}
