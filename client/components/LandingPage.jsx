import React from 'react';

const LandingPage = ({ onStart }) => {
    const blogs = [
        { title: "The Future of Generative AI", date: "Oct 12, 2023", snippet: "Exploring the boundaries of what large language models can achieve.", image: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=1000&auto=format&fit=crop" },
        { title: "Optimizing Neural Networks", date: "Sep 28, 2023", snippet: "A deep dive into the architecture that powers Matrix's engine.", image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=1000&auto=format&fit=crop" },
        { title: "Design Ethics in AI", date: "Sep 15, 2023", snippet: "Balancing aesthetics with functionality in modern interfaces.", image: "https://images.unsplash.com/photo-1676299000036-96f63369e40b?q=80&w=1000&auto=format&fit=crop" }
    ];

    const creators = [
        { name: "Tanya Bharti", role: "3rd Year Student at Lovely Professional University", color: "from-gray-500 to-gray-700" }
    ];

    return (
        // Force 'dark' class to ignore global theme state on landing page
        <div className="dark bg-[#000000] text-white relative w-full flex flex-col overflow-x-hidden min-h-screen selection:bg-white/30 selection:text-white">

            {/* Fixed Navbar with Logo on Left */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-xl border-b border-white/5">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    {/* Logo on Left */}
                    <div className="flex items-center gap-3 opacity-90 hover:opacity-100 transition-opacity cursor-pointer">
                        <i className="fa-solid fa-robot text-2xl bg-gradient-to-tr from-white to-gray-400 bg-clip-text text-transparent animate-robot-float drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]"></i>
                        <span className="text-xl font-display font-bold tracking-[0.2em] text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">MATRIX</span>
                    </div>

                    {/* Login/Signup Button on Right */}
                    <div className="flex items-center gap-4">
                        <button
                            onClick={onStart}
                            className="px-5 py-2 rounded-full border border-white/20 text-white font-semibold text-sm hover:bg-white/10 transition-all"
                        >
                            Login
                        </button>
                        <button
                            onClick={onStart}
                            className="px-5 py-2 rounded-full bg-white text-black font-semibold text-sm hover:bg-gray-200 transition-all shadow-lg"
                        >
                            Sign Up
                        </button>
                    </div>
                </div>
            </nav>

            {/* ---------------- HERO SECTION / ILLUSION WRAPPER ---------------- */}
            <div className="relative min-h-[90vh] w-full overflow-hidden flex flex-col items-center pt-24 pb-20 border-b border-white/5 z-10">

                {/* ILLUSION BACKGROUND: Moving Grid Tunnel (Monochrome) */}
                <div className="absolute inset-0 w-full h-[150%] bg-[#000000] transform-style-3d origin-center pointer-events-none">
                    {/* The grid that moves towards the viewer */}
                    <div className="absolute inset-[-100%] illusion-grid opacity-20 animate-tunnel"></div>

                    {/* Radial overlay to fade edges */}
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#000000_80%)]"></div>
                </div>

                {/* ---------------- TEXT CONTENT (Reflect Style - Monochrome) ---------------- */}
                <div className="relative z-20 flex flex-col items-center justify-center text-center px-4 animate-fade-in mt-8">

                    {/* Pill Badge */}
                    <div className="mb-8 px-4 py-1.5 rounded-full border border-white/20 bg-white/5 backdrop-blur-md flex items-center gap-2 text-xs font-medium text-gray-300 shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:bg-white/10 transition-colors cursor-default">
                        <i className="fa-solid fa-wand-magic-sparkles text-[10px] text-white"></i>
                        <span>New: Our AI model just upgraded</span>
                    </div>

                    {/* Headline */}
                    <h1 className="text-5xl md:text-7xl font-display font-medium text-white mb-2 tracking-tight leading-[1.1] drop-shadow-2xl">
                        Think better with <br className="hidden md:block" />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-300 to-gray-500 animate-shimmer bg-[length:200%_auto]">Matrix</span>
                    </h1>

                </div>

                {/* ---------------- CENTER VISUAL: WHITE DWARF ECLIPSE ---------------- */}
                {/* Added margin-top (mt-32) to create significant gap between text and eclipse */}
                <div className="flex flex-col items-center z-10 relative group mt-32">

                    {/* Main Interaction Wrapper */}
                    <div
                        className="relative flex items-center justify-center cursor-pointer"
                        onClick={onStart}
                        title="Click to Enter Interface"
                    >
                        {/* 1. The Deep Atmosphere Glow (Massive white/gray aura behind) */}
                        <div className="absolute w-[800px] h-[400px] bg-white/5 blur-[120px] rounded-full top-[-100px] opacity-40 group-hover:opacity-60 transition-opacity duration-1000 pointer-events-none"></div>

                        {/* 2. The Horizon Reflection (Light hitting the 'floor') */}
                        <div className="absolute bottom-[-40px] w-[600px] h-[40px] bg-white/10 blur-[60px] rounded-[100%] pointer-events-none"></div>

                        {/* 3. THE ECLIPSE CONSTRUCTION */}
                        <div className="relative w-[300px] h-[300px] md:w-[500px] md:h-[500px] rounded-full transition-transform duration-1000 group-hover:scale-105">

                            {/* A. The Corona (Bright white rim) */}
                            <div className="absolute inset-0 rounded-full bg-gradient-to-b from-white via-gray-500 to-transparent blur-2xl opacity-50"></div>

                            {/* B. The Inner Glow Ring (Sharper) */}
                            <div className="absolute inset-[4px] rounded-full bg-gradient-to-b from-gray-100 via-zinc-800 to-[#000000] opacity-90"></div>

                            {/* C. The Void (Deep Black Center) */}
                            <div className="absolute inset-[8px] rounded-full bg-[#000000] shadow-[inset_0_-40px_100px_rgba(255,255,255,0.05)] overflow-hidden">
                                {/* Accretion dust inside the black hole - Monochrome */}
                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 animate-spin-slow mix-blend-screen grayscale"></div>
                            </div>

                            {/* D. Top Shine (The blinding light at the top of the ring) */}
                            <div className="absolute top-[-2px] left-1/2 -translate-x-1/2 w-2/3 h-32 bg-white blur-[50px] opacity-70 rounded-full pointer-events-none mix-blend-overlay"></div>

                            {/* E. Horizontal Flare (The 'surface' strike) */}
                            <div className="absolute bottom-[20%] left-1/2 -translate-x-1/2 w-[120%] h-[1px] bg-white blur-[1px] opacity-30 rounded-full shadow-[0_0_20px_rgba(255,255,255,0.5)]"></div>

                        </div>
                    </div>

                </div>

                {/* BOTTOM FADE TRANSITION */}
                <div className="absolute bottom-0 left-0 w-full h-40 bg-gradient-to-t from-[#000000] via-[#000000] to-transparent pointer-events-none z-20"></div>
            </div>


            {/* ---------------- CONTENT SECTIONS (Monochrome) ---------------- */}

            {/* Features */}
            <div id="features" className="w-full py-20 px-6 relative z-10 bg-[#000000]">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-16 text-center">
                        <h2 className="text-3xl md:text-4xl font-display font-light text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-600 mb-4 tracking-wide">
                            System Capabilities
                        </h2>
                        <div className="h-px w-20 bg-gradient-to-r from-transparent via-white/50 to-transparent mx-auto"></div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            { title: "Neural Analysis", desc: "Process complex datasets with quantum-like speed and precision.", icon: "fa-brain" },
                            { title: "Creative Engine", desc: "Generate content that transcends boundaries and inspires innovation.", icon: "fa-wand-magic-sparkles" },
                            { title: "Encrypted Core", desc: "Enterprise-grade security ensuring your data remains sovereign.", icon: "fa-shield-halved" }
                        ].map((feature, idx) => (
                            <div key={idx} className="relative p-1 rounded-2xl bg-gradient-to-b from-white/10 to-transparent hover:from-white/30 transition-all duration-500 group">
                                <div className="relative h-full bg-[#050505] p-8 rounded-xl overflow-hidden border border-white/5">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/5 to-transparent rounded-bl-[100px] transition-all duration-500 group-hover:scale-110"></div>

                                    {/* Brighter icon background and full white icon */}
                                    <div className="w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 text-white">
                                        <i className={`fa-solid ${feature.icon} text-xl`}></i>
                                    </div>

                                    <h3 className="font-display text-white text-xl mb-3 tracking-wide group-hover:text-gray-300 transition-colors">{feature.title}</h3>
                                    <p className="text-sm text-gray-500 leading-relaxed font-light group-hover:text-gray-400 transition-colors">{feature.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Blogs Section */}
            <div className="w-full py-32 px-6 bg-[#000000] relative overflow-hidden z-10">
                <div className="absolute left-0 top-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>

                <div className="max-w-7xl mx-auto relative z-10">
                    <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-6">
                        <div>
                            <h2 className="text-4xl font-display font-light text-white mb-2">Latest Insights</h2>
                            <p className="text-gray-500 font-light text-sm">Curated thoughts on intelligence and design.</p>
                        </div>
                        <button className="px-6 py-2 border border-white/20 rounded-full text-xs hover:bg-white hover:text-black transition-all uppercase tracking-wider text-gray-300">
                            View All Articles
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {blogs.map((blog, idx) => (
                            <div key={idx} className="group cursor-pointer">
                                <div className="h-64 mb-6 rounded-2xl relative overflow-hidden border border-white/5 grayscale group-hover:grayscale-0 transition-all duration-700">
                                    <div className="absolute inset-0 bg-gray-900 transition-transform duration-700 group-hover:scale-105">
                                        <div className="w-full h-full bg-gradient-to-br from-gray-800 to-black group-hover:opacity-50 transition-opacity"></div>
                                        <img src={blog.image} alt="Blog" className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity duration-700" />
                                    </div>

                                    {/* Overlay Date */}
                                    <div className="absolute top-4 left-4 px-3 py-1 bg-black/80 backdrop-blur-md border border-white/10 rounded-full text-[10px] uppercase tracking-wider text-white">
                                        {blog.date}
                                    </div>
                                </div>

                                <h3 className="text-xl font-display text-white mb-3 group-hover:text-gray-300 transition-colors leading-tight">{blog.title}</h3>
                                <p className="text-sm text-gray-500 font-light leading-relaxed line-clamp-2">{blog.snippet}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Creators Section */}
            <div id="creators" className="w-full py-32 px-6 relative bg-[#000000] z-10 border-t border-white/5">
                <div className="max-w-4xl mx-auto text-center">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-[0.4em] mb-4 block">Creator</span>
                    <h2 className="text-3xl md:text-5xl font-display font-light text-white mb-20">The Mind Behind Matrix</h2>

                    <div className="flex flex-wrap justify-center gap-16 md:gap-24">
                        {creators.map((creator, idx) => (
                            <div key={idx} className="group flex flex-col items-center relative">
                                <div className="relative mb-8">
                                    <div className={`absolute inset-0 bg-gradient-to-br ${creator.color} rounded-full blur-[20px] opacity-10 group-hover:opacity-40 transition-opacity duration-500`}></div>
                                    <div className="relative w-24 h-24 rounded-full p-[1px] bg-gradient-to-br from-white/20 to-transparent group-hover:from-white group-hover:to-gray-400 transition-colors duration-500">
                                        <div className="w-full h-full rounded-full bg-[#050505] flex items-center justify-center overflow-hidden">
                                            <div className="text-2xl font-display text-gray-600 group-hover:text-white transition-colors duration-300">
                                                {creator.name.charAt(0)}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="text-center">
                                    <h4 className="font-display text-white text-lg tracking-wide mb-1 transition-all">
                                        {creator.name}
                                    </h4>
                                    <p className="text-[10px] text-gray-400 uppercase tracking-widest leading-relaxed">
                                        3rd Year Student<br />
                                        Lovely Professional University
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Minimal Footer */}
            <footer className="w-full py-12 border-t border-white/5 flex flex-col items-center justify-center bg-[#000000] relative z-10">
                {/* Brighter icons (gray-400 instead of gray-600) */}
                <div className="flex gap-6 mb-8 text-gray-400">
                    <i className="fa-brands fa-twitter hover:text-white cursor-pointer transition-colors text-lg"></i>
                    <i className="fa-brands fa-github hover:text-white cursor-pointer transition-colors text-lg"></i>
                    <i className="fa-brands fa-linkedin hover:text-white cursor-pointer transition-colors text-lg"></i>
                </div>
                <p className="text-[10px] text-gray-700 uppercase tracking-[0.2em]">
                    &copy; 2025 Matrix Systems. All Rights Reserved.
                </p>
            </footer>
        </div>
    );
};

export default LandingPage;
