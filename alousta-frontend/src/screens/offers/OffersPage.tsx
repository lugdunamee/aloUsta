import { useState, useEffect } from "react";
import { Heart, Wallet, Bell, ChevronLeft, Star } from "lucide-react";
import api from "../../../axiosConfig.ts";

interface Offer {
    id: number;
    masterName: string;
    price: number;
    availableTime: string;
    rating: string;
    masterPhoto?: string;
}

const OffersPage = () => {
    const handleAcceptOffer = async (offerId: number) => {
        try {
            // На твоем скриншоте ключ в localStorage называется userId
            const clientId = localStorage.getItem("userId");

            if (!clientId) {
                alert("İstifadəçi tapılmadı. Yenidən daxil olun.");
                return;
            }

            // Твой эндпоинт из OrderController: POST /api/v1/orders/accept/{offerId}
            const response = await api.post(`/api/v1/orders/accept/${offerId}`, {}, {
                headers: {
                    "X-User-Id": clientId
                }
            });

            if (response.status === 200) {
                alert("Usta uğurla təsdiqləndi! Sifariş icra mərhələsinə keçdi.");
                // Перенаправляем на страницу заказов, где статус уже будет зеленым
                window.location.href = "/customer-orders";
            }
        } catch (error) {
            console.error("Xəta baş verdi:", error);
            alert("Ustanı təsdiqləmək mümkün olmadı. Yenidən yoxlayın.");
        }
    };
    const requestId = window.location.pathname.split("/").pop();
    const [offers, setOffers] = useState<Offer[]>([]);
    const [loading, setLoading] = useState(true);

    const [profileImage] = useState<string>(() => {
        return localStorage.getItem("userAvatar") || "/avatar.png";
    });

    useEffect(() => {
        const fetchOffers = async () => {
            try {
                setLoading(true);
                const response = await api.get(`/api/v1/offers/request/${requestId}`);
                setOffers(response.data);
            } catch (error) {
                console.error("Təklifləri yükləmək mümkün olmadı", error);
            } finally {
                setLoading(false);
            }
        };
        fetchOffers();
    }, [requestId]);

    return (
        <div className="min-h-screen flex flex-col bg-white relative font-sans overflow-x-hidden">
            {/* Тот же фон, что и в заказах */}
            <div
                className="fixed top-0 left-0 w-full h-full z-0 opacity-80"
                style={{ backgroundImage: "url('/image.svg')", backgroundSize: 'cover', pointerEvents: 'none' }}
            />

            <div className="relative z-10 flex flex-col flex-grow">
                {/* Header (копия из заказов) */}
                <header className="w-full px-6 py-4 flex items-center justify-between bg-transparent">
                    <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.location.href="/"}>
                        <img src="/group-7067.png" alt="Logo" className="h-10 w-auto" />
                        <span className="text-2xl font-bold text-[#2D3436]">Alo Usta</span>
                    </div>
                    <nav className="hidden md:flex gap-8 text-lg font-medium text-[#2D3436]">
                        <span className="cursor-pointer hover:text-yellow-600" onClick={() => window.location.href="/"}>Ana səhifə</span>
                        <span className="cursor-pointer hover:text-yellow-600" onClick={() => window.location.href="/customer-dashboard"}>Yeni Sifariş Yarat</span>
                        <span className="cursor-pointer hover:text-yellow-600" onClick={() => window.location.href="/customer-orders"}>Sifarişlərim</span>
                    </nav>
                    <div className="flex items-center gap-4">
                        <div className="flex gap-2">
                            {[Heart, Wallet, Bell].map((Icon, i) => (
                                <div key={i} className="p-2 rounded-full bg-[#FFE273]/70 text-[#2D3436] cursor-pointer">
                                    <Icon size={20} />
                                </div>
                            ))}
                        </div>
                        <img src={profileImage} alt="Profile" className="w-10 h-10 rounded-full border-2 border-[#FED330] object-cover" />
                    </div>
                </header>

                <main className="max-w-[1340px] w-full mx-auto px-4 py-12 flex-grow">

                    {/* Кнопка назад (Rectangle 358) */}
                    <button
                        onClick={() => window.location.href = "/customer-orders"}
                        className="mb-8 flex items-center gap-2 px-6 py-3 border border-[#FED330] rounded-[15px] text-[#2D3436] font-medium hover:bg-[#FED330]/10 transition-all w-fit"
                    >
                        <ChevronLeft size={20} /> Sifarişlərimə qayıt
                    </button>

                    <h1 className="text-5xl font-bold text-[#2D3436] mb-4">
                        Sifariş №{requestId} üçün gələn təkliflər
                    </h1>
                    <p className="text-xl text-[#2D3436]/60 mb-10">
                        {offers.length} təklif mövcuddur
                    </p>

                    <div className="space-y-10">
                        {loading ? (
                            <div className="text-center py-20 text-xl">Yüklənir...</div>
                        ) : offers.length === 0 ? (
                            <div className="text-center py-20 bg-white/50 rounded-3xl border border-dashed border-gray-300">
                                <p className="text-xl opacity-60">Hələ ki, heç bir usta təklif göndərməyib.</p>
                            </div>
                        ) : (
                            offers.map((offer) => (
                                <div
                                    key={offer.id}
                                    className="bg-white rounded-[15px] p-8 shadow-lg border border-[#FED330] transition-all flex flex-col md:flex-row justify-between items-center gap-8 w-[1340px] min-h-[258px]"
                                >
                                    {/* Мастер Инфо */}
                                    <div className="flex items-center gap-6">
                                        <div className="w-[137px] h-[137px] rounded-full border-[2.4px] border-[#FFC800] overflow-hidden">
                                            <img src={offer.masterPhoto || "/master-placeholder.png"} alt="Master" className="w-full h-full object-cover" />
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-bold text-[#2D3436]">Usta: {offer.masterName}</h3>
                                            <div className="flex items-center gap-2 text-[#FDB022] mt-2">
                                                <Star size={18} fill="currentColor" />
                                                <span className="text-[#2D3436] font-medium">{offer.rating || "4.9 / 5.0"}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Цена и время */}
                                    <div className="flex-1 text-center md:text-left space-y-2">
                                        <p className="text-2xl font-bold text-[#2D3436]">
                                            Qiymət Təklifi: <span className="text-[#00AC47]">{offer.price} AZN</span>
                                        </p>
                                        <p className="text-xl text-[#2D3436]/70">
                                            Gəliş vaxtı: {offer.availableTime}
                                        </p>
                                    </div>

                                    {/* Кнопки действий */}
                                    <div className="flex flex-col gap-4 min-w-[220px]">
                                        <button className="border-2 border-[#FFE273] text-[#2D3436] py-3 px-6 rounded-[15px] font-bold hover:bg-[#FFE273]/10 transition-all">
                                            Profilə bax
                                        </button>
                                        <button onClick={() => handleAcceptOffer(offer.id)}
                                            className="bg-[#FFE273] border border-[#2D3436] py-3 px-6 rounded-[15px] font-bold text-[#2D3436] hover:bg-[#FED330] transition-all">

                                            Seç və Təsdiqlə
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </main>

                {/* Footer (копия из заказов) */}
                <footer className="w-full bg-[#2D3436] py-16 mt-auto relative z-10">
                    <div className="max-w-[1340px] mx-auto px-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 items-start mb-12">
                            <div className="space-y-4">
                                <div className="flex items-center gap-2">
                                    <img src="/group-7067.png" alt="Logo" className="h-10 w-auto brightness-0 invert" />
                                    <span className="text-3xl font-bold text-[#FED330]">Alo Usta</span>
                                </div>
                                <p className="text-gray-400 text-lg max-w-xs">Münasib qiymət və keyfiyyətli işlə evinizə rahatlıq bəxş edirik.</p>
                            </div>
                            <div className="flex flex-col gap-3">
                                <h4 className="text-[#FED330] font-bold text-xl mb-2">Faydalı linklər</h4>
                                <a href="/" className="text-gray-400 hover:text-[#FED330]">Ana səhifə</a>
                                <a href="/customer-dashboard" className="text-gray-400 hover:text-[#FED330]">Sifariş yarat</a>
                            </div>
                            <div className="flex flex-col gap-3">
                                <h4 className="text-[#FED330] font-bold text-xl mb-2">Əlaqə</h4>
                                <p className="text-gray-400">info@alousta.az</p>
                                <p className="text-gray-400">Bakı, Azərbaycan</p>
                            </div>
                        </div>
                        <div className="pt-8 border-t border-gray-700 text-center text-gray-500 text-sm">
                            © 2026 Alo Usta. Bütün hüquqlar qorunur.
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default OffersPage;