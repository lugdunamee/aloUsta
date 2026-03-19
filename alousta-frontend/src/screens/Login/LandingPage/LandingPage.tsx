import React from 'react';

// Компонент Logo
const Logo = ({ light = false }: { light?: boolean }) => (
    <div className="flex items-center gap-2">
        <div className="relative w-[45px] h-[45px] bg-[#FED330] rounded-full flex items-center justify-center">
            <div className="w-[12px] h-[12px] bg-white rounded-full border-2 border-[#FED330]" />
            <span className={`absolute -bottom-2 -right-6 font-bold text-[18px] ${light ? 'text-white' : 'text-[#2D3436]'}`}>
                Alo Usta
            </span>
        </div>
    </div>
);

const LandingPage: React.FC = () => {
    const navigateTo = (path: string) => {
        window.location.pathname = path;
    };

    return (
        <div className="min-h-screen bg-white font-['Poppins'] overflow-x-hidden relative">

            {/* ДОБАВЛЕНО: Глобальный фон (Желтые полосы/векторы) */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none -z-0 overflow-hidden">
                <img
                    src="/landingpage/background.svg"
                    alt=""
                    className="w-full object-cover"
                />
            </div>

            {/* HEADER */}
            <header className="fixed top-0 w-full bg-white/90 backdrop-blur-md z-50 border-b border-gray-100">
                <div className="max-w-[1440px] mx-auto px-10 h-[100px] flex items-center justify-between">
                    <Logo />
                    <nav className="hidden lg:flex items-center gap-[42px] font-medium text-[18px] text-[#2D3436]">
                        <a href="/" className="font-bold border-b-2 border-[#FED330]">Ana səhifə</a>
                        <a href="#services" className="hover:text-[#FED330] transition-colors">Xidmətlər</a>
                        <a href="#about" className="hover:text-[#FED330] transition-colors">Haqqımızda</a>
                        <a href="/master-login" className="hover:text-[#FED330] transition-colors">Usta ol</a>
                    </nav>
                    <div className="flex items-center gap-4">
                        <span className="font-medium text-[17px] mr-4 cursor-pointer">AZ</span>
                        <button onClick={() => navigateTo('/customer-login')} className="px-8 py-3 border border-[#FED330] rounded-[15px] font-semibold text-[#2D3436] hover:bg-gray-50 transition-all">Daxil ol</button>
                        <button onClick={() => navigateTo('/register')} className="px-8 py-3 bg-[#FFE273] rounded-[15px] font-semibold text-[#2D3436] hover:bg-[#FED330] shadow-md transition-all">Qeydiyyat</button>
                    </div>
                </div>
            </header>

            {/* ТВОЙ КОНТЕНТ (БЕЗ ИЗМЕНЕНИЙ ПУТЕЙ) */}
            <main className="relative z-10">
                {/* HERO SECTION */}
                <section className="relative pt-[150px] pb-[100px] max-w-[1440px] mx-auto px-10 flex flex-col lg:flex-row items-center">
                    <div className="lg:w-1/2">
                        <div className="w-[103px] h-0 border-2 border-[#2D3436] mb-8" />
                        <h1 className="text-[40px] lg:text-[56px] font-bold leading-[1.2] text-[#2D3436] mb-6">Usta tapmaq artıq daha asan və sürətlidir!</h1>
                        <p className="text-[18px] text-[#2D3436] opacity-90 max-w-[600px] mb-10">Usta axtarmağa saatlarla vaxt itirməyin. Alo Usta ilə saniyələr ərzində sizə yaxın peşəkarı seçin və probleminizi dərhal həll edin.</p>
                        <div className="flex gap-5">
                            <button onClick={() => navigateTo('/customer-login')} className="px-10 py-4 bg-[#FFE273] rounded-[15px] font-bold text-[#2D3436] hover:scale-105 transition-transform">İndi Sifariş Et</button>
                            <button onClick={() => navigateTo('/master-login')} className="px-10 py-4 border border-[#FED330] rounded-[15px] font-bold text-[#2D3436] hover:bg-gray-50 transition-all">Usta kimi qoşul</button>
                        </div>
                    </div>
                    <div className="lg:w-1/2 mt-10 lg:mt-0 relative">
                        <img src="/./landingpage/hero.svg" alt="Hero" className="w-full object-contain relative z-10" />
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-gradient-to-r from-[#FED330] to-transparent opacity-10 rounded-full blur-3xl -z-10" />
                    </div>
                </section>

                {/* WHY US SECTION */}
                <section id="about" className="py-20 relative overflow-hidden">
                    <div className="max-w-[1440px] mx-auto px-10">
                        <h2 className="text-[40px] font-bold text-center text-[#2D3436] mb-16">Niyə məhz biz?</h2>
                        <div className="grid md:grid-cols-3 gap-10 relative">
                            <div className="hidden md:block absolute left-1/3 top-0 bottom-0 w-px bg-[#FED330] opacity-30" />
                            <div className="hidden md:block absolute left-2/3 top-0 bottom-0 w-px bg-[#FED330] opacity-30" />
                            {[
                                { title: "Peşəkar Usta Heyəti", desc: "Müxtəlif sahələr üzrə ixtisaslaşmış təcrübəli ustalarla işinizi peşəkarlara həvalə edin." },
                                { title: "Sabit Xidmət Haqqı", desc: "Sifariş üçün cəmi 25 AZN ödəyin. Qalan ödənişi isə görülən işə əsasən birbaşa usta ilə razılaşdırırsınız." },
                                { title: "Keyfiyyətli Nəticə", desc: "Müştəri məmnuniyyəti bizim üçün prioritetdir. Hər bir tapşırığa fərdi və keyfiyyətli yanaşma." }
                            ].map((item, i) => (
                                <div key={i} className="text-center flex flex-col items-center p-6">
                                    <div className="w-[70px] h-[70px] border-8 border-[#FED330] mb-6" />
                                    <h3 className="text-[20px] font-bold mb-4">{item.title}</h3>
                                    <p className="text-[14px] text-[#2D3436] opacity-80 leading-relaxed">{item.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* MASTER RECRUITMENT SECTION */}
                <section className="py-20">
                    <div className="max-w-[1440px] mx-auto px-10 flex flex-col lg:flex-row-reverse items-center gap-20">
                        <div className="lg:w-1/2">
                            <h2 className="text-[40px] font-bold text-[#2D3436] mb-6">Ustasınız? Bizə qoşulun!</h2>
                            <p className="text-[18px] opacity-90 mb-8">Reklam və müştəri axtarmağa vaxt itirməyin. Alo Usta-ya qoşularaq gün ərzində onlarla yeni sifariş qəbul edin.</p>
                            <button onClick={() => navigateTo('/master-login')} className="px-10 py-4 bg-[#FFE273] border border-[#2D3436] rounded-[15px] font-bold">Usta kimi qoşul</button>
                        </div>
                        <div className="lg:w-1/2">
                            <img src="/landingpage/master.svg" alt="Master" className="rounded-[78px] border-4 border-dashed border-[#FED330] shadow-xl" />
                        </div>
                    </div>
                </section>

                {/* Остальные секции (Services, Reviews, CTA) остаются как у тебя */}
            </main>

            {/* FOOTER */}
            <footer className="bg-[#2D3436] text-white pt-20 pb-10 relative z-10">
                {/* Твой код футера */}
                <div className="max-w-[1440px] mx-auto px-10 grid md:grid-cols-4 gap-12">
                    <div className="flex flex-col gap-6"><Logo light /><p className="opacity-70 mt-4 leading-relaxed">Münasib qiymət və keyfiyyətli işlə evinizə rahatlıq bəxş edirik.</p></div>
                    <div>
                        <h4 className="text-[#FED330] text-[20px] font-bold mb-6 opacity-70">Faydalı Linklər</h4>
                        <ul className="flex flex-col gap-3 opacity-80">
                            <li><a href="/" className="hover:text-[#FED330]">Ana səhifə</a></li>
                            <li><a href="#services" className="hover:text-[#FED330]">Xidmətlər</a></li>
                            <li><a href="#about" className="hover:text-[#FED330]">Haqqımızda</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-[#FED330] text-[20px] font-bold mb-6 opacity-70">Əlaqə</h4>
                        <ul className="flex flex-col gap-3 opacity-80 text-[15px]"><li>info@alousta.az</li><li>Nərimanov r., Məmməd Araz 20</li></ul>
                    </div>
                    <div>
                        <h4 className="text-[#FED330] text-[20px] font-bold mb-6 opacity-70">Bizi İzləyin</h4>
                        <div className="flex flex-col gap-4">
                            <img src="/google-icon.png" alt="Google Play" className="w-[150px] cursor-pointer" />
                            <img src="/apple-icon.png" alt="App Store" className="w-[150px] cursor-pointer" />
                        </div>
                    </div>
                </div>
            </footer>

            <style>{`.clip-star { clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%); }`}</style>
        </div>
    );
};

export default LandingPage;