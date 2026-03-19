// 1. Убрали неиспользуемый импорт React, оставили только хуки
import { useState, useEffect } from "react";
import { Heart, Wallet, Bell, Clock, Calendar, ChevronRight } from "lucide-react";
import api from "../../../axiosConfig.ts";

interface Order {
    id: number;
    serviceType: string;
    description: string;
    status: string;
    date: string;
    timeRange: string;
    offerCount: number;
    price?: number;
    masterName?: string;
    masterRating?: string;
}

const MyOrdersPage = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("ALL");

    // Состояния для пагинации
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const [profileImage] = useState<string>(() => {
        if (typeof window !== "undefined" && window.localStorage) {
            return localStorage.getItem("userAvatar") || "/avatar.png";
        }
        return "/avatar.png";
    });

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                setLoading(true);
                // 2. Добавили параметры пагинации в запрос
                const response = await api.get(`/api/v1/requests/my?page=${currentPage}&size=5`);

                // 3. Исправлено: берем данные из .content, так как бэкенд возвращает Page
                if (response.data && response.data.content) {
                    setOrders(response.data.content);
                    setTotalPages(response.data.totalPages);
                }
            } catch (error) {
                console.error("Sifarişləri yükləmək mümkün olmadı", error);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, [currentPage]); // Перезагружаем при смене страницы

    const filteredOrders = orders.filter(order => {
        if (activeTab === "ALL") return true;
        if (activeTab === "ACTIVE") return order.status === "OPEN" || order.status === "IN_PROGRESS";
        if (activeTab === "COMPLETED") return order.status === "COMPLETED";
        return true;
    });

    return (
        <div className="min-h-screen flex flex-col bg-white relative font-sans overflow-x-hidden">
            <div
                className="fixed top-0 left-0 w-full h-full z-0 opacity-80"
                style={{ backgroundImage: "url('/image.svg')", backgroundSize: 'cover', pointerEvents: 'none' }}
            />

            <div className="relative z-10 flex flex-col flex-grow">
                <header className="w-full px-6 py-4 flex items-center justify-between bg-transparent">
                    <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.location.href="/"}>
                        <img src="/group-7067.png" alt="Logo" className="h-10 w-auto" />
                        <span className="text-2xl font-bold text-[#2D3436]">Alo Usta</span>
                    </div>
                    <nav className="hidden md:flex gap-8 text-lg font-medium text-[#2D3436]">
                        <span className="cursor-pointer hover:text-yellow-600" onClick={() => window.location.href="/"}>Ana səhifə</span>
                        <span className="cursor-pointer hover:text-yellow-600" onClick={() => window.location.href="/customer-dashboard"}>Yeni Sifariş Yarat</span>
                        <span className="border-b-2 border-[#FED330] font-bold cursor-default">Sifarişlərim</span>
                    </nav>
                    <div className="flex items-center gap-4">
                        <div className="flex gap-2">
                            {[Heart, Wallet, Bell].map((Icon, i) => {
                                // Проверяем, есть ли вообще заказы с откликами для иконки колокольчика (индекс 2)
                                const hasUnreadOffers = i === 2 && orders.some(o => o.status === 'OPEN' && o.offerCount > 0);

                                return (
                                    <div key={i} className="p-2 rounded-full bg-[#FFE273]/70 text-[#2D3436] cursor-pointer relative">
                                        <Icon size={20} />
                                        {hasUnreadOffers && (
                                            <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-bounce"></span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                        <img src={profileImage} alt="Profile" className="w-10 h-10 rounded-full border-2 border-[#FED330] object-cover" />
                    </div>
                </header>

                <main className="max-w-[1340px] w-full mx-auto px-4 py-12 flex-grow">
                    <h1 className="text-5xl font-bold text-[#2D3436] mb-10">Sifarişlərim</h1>

                    <div className="flex gap-10 border-b border-gray-200 mb-8 pb-2">
                        {[
                            { id: "ALL", label: "Hamısı" },
                            { id: "ACTIVE", label: "Aktiv" },
                            { id: "COMPLETED", label: "Tamamlandı" }
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`text-xl transition-all relative ${
                                    activeTab === tab.id ? "text-[#2D3436] font-bold" : "text-[#2D3436]/50"
                                }`}
                            >
                                {tab.label}
                                {activeTab === tab.id && (
                                    <div className="absolute -bottom-[10px] left-0 w-full h-1 bg-[#FED330]" />
                                )}
                            </button>
                        ))}
                    </div>

                    <div className="space-y-6">
                        {loading ? (
                            <div className="text-center py-20 text-xl">Yüklənir...</div>
                        ) : filteredOrders.length === 0 ? (
                            <div className="text-center py-20 bg-white/50 rounded-3xl border border-dashed border-gray-300">
                                <p className="text-xl opacity-60">Hələ ki, heç bir sifarişiniz yoxdur.</p>
                            </div>
                        ) : (
                            <>
                                {filteredOrders.map((order) => (
                                    <div
                                        key={order.id}
                                        className={`bg-white rounded-[15px] p-8 shadow-lg border transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-6 ${
                                            order.status === 'OPEN' ? 'border-[#FED330]' :
                                                order.status === 'IN_PROGRESS' ? 'border-[#00AC47]' : 'border-gray-200'
                                        }`}
                                    >
                                        <div className="flex-1 space-y-3">
                                            <div className="flex items-center gap-4">
                                                <h3 className="text-2xl font-bold text-[#2D3436]">Sifariş №{order.id}</h3>
                                                <span className={`px-4 py-1 rounded-full text-sm font-bold border ${
                                                    order.status === 'OPEN' ?
                                                        (order.offerCount > 0
                                                            ? 'bg-[#3F5CBD] border-black text-white animate-pulse' // Синий, если есть предложения
                                                            : 
                                                        'bg-[#FED330] border-black text-black' ):
                                                        order.status === 'IN_PROGRESS' ? 'bg-[#00AC47] border-black text-white' : 'bg-gray-100 border-gray-400 text-gray-600'
                                                }`}>
                                                    {order.status === 'OPEN'
                                                        ? (order.offerCount > 0 ? 'Təklif var 🔥' : 'Gözləmədə')
                                                        : order.status === 'IN_PROGRESS' ? 'Usta yoldadır' : 'Tamamlandı'}
                                                </span>
                                            </div>

                                            <p className="text-lg text-[#2D3436] font-medium">{order.serviceType} ({order.description})</p>

                                            <div className="flex flex-wrap gap-6 text-[#2D3436]/70">
                                                <div className="flex items-center gap-2"><Calendar size={18} /> {order.date}</div>
                                                <div className="flex items-center gap-2"><Clock size={18} /> {order.timeRange}</div>
                                            </div>

                                            {order.status === 'OPEN' && (
                                                <p className="text-[#2D3436]/60 font-semibold italic">
                                                    Artıq {order.offerCount || 0} usta sizə təklif göndərib
                                                </p>
                                            )}

                                            {order.masterName && (
                                                <div className="flex items-center gap-3 pt-2">
                                                    <div className="w-10 h-10 bg-gray-200 rounded-full overflow-hidden border border-[#FED330]">
                                                        <img src="/master-placeholder.png" alt="Master" />
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-[#2D3436]">Usta: {order.masterName}</p>
                                                        <p className="text-sm">⭐ {order.masterRating}</p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* ВСТАВЛЯЕШЬ ВМЕСТО НЕГО ЭТОТ (с логикой статусов): */}
                                        <div className="flex flex-col gap-3 min-w-[200px]">
                                            {order.status === 'OPEN' ? (
                                                <button
                                                    onClick={() => window.location.href = `/offers/${order.id}`}
                                                    className="bg-[#FFE273] border border-[#2D3436] py-3 px-6 rounded-[15px] font-bold flex items-center justify-center gap-2 hover:bg-[#FED330]"
                                                >
                                                    Təkliflərə bax <ChevronRight size={20} />
                                                </button>
                                            ) : order.status === 'COMPLETED' ? (
                                                <button
                                                    onClick={() => window.location.href = `/rate-master/${order.id}`}
                                                    className="bg-[#2D3436] text-white py-3 px-6 rounded-[15px] font-bold hover:bg-black transition-all"
                                                >
                                                    Qiymətləndir
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => window.location.href = `/order-details/${order.id}`}
                                                    className="bg-[#00AC47] text-white py-3 px-6 rounded-[15px] font-bold hover:bg-[#008f3a] transition-all"
                                                >
                                                    Detallara bax
                                                </button>
                                            )}

                                            {order.price && (
                                                <p className="text-center font-bold text-2xl text-[#2D3436] mt-2">
                                                    {order.price} AZN
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                ))}

                                {/* 4. Добавлен блок переключения страниц */}
                                {totalPages > 1 && (
                                    <div className="flex justify-center gap-2 mt-10">
                                        {[...Array(totalPages)].map((_, i) => (
                                            <button
                                                key={i}
                                                onClick={() => setCurrentPage(i)}
                                                className={`w-10 h-10 rounded-full font-bold ${
                                                    currentPage === i ? "bg-[#FED330]" : "bg-gray-100"
                                                }`}
                                            >
                                                {i + 1}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </main>

                {/* Footer на основе твоего SVG */}
                <footer className="w-full bg-[#2D3436] py-16 mt-auto relative z-10">
                    <div className="max-w-[1340px] mx-auto px-6">
                        {/* Верхняя часть футера */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 items-start mb-12">

                            {/* Блок 1: Лого и Слоган */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2">
                                    <img src="/group-7067.png" alt="Logo" className="h-10 w-auto brightness-0 invert" />
                                    <span className="text-3xl font-bold text-[#FED330]">Alo Usta</span>
                                </div>
                                <p className="text-gray-400 text-lg max-w-xs">
                                    Münasib qiymət və keyfiyyətli işlə evinizə rahatlıq bəxş edirik.
                                </p>
                            </div>

                            {/* Блок 2: Навигация */}
                            <div className="flex flex-col gap-3">
                                <h4 className="text-[#FED330] font-bold text-xl mb-2">Faydalı linklər</h4>
                                <a href="/" className="text-gray-400 hover:text-[#FED330] transition-all">Ana səhifə</a>
                                <a href="/customer-dashboard" className="text-gray-400 hover:text-[#FED330] transition-all">Sifariş yarat</a>
                                <a href="/my-orders" className="text-gray-400 hover:text-[#FED330] transition-all">Sifarişlərim</a>
                            </div>

                            {/* Блок 3: Контакты */}
                            <div className="flex flex-col gap-3">
                                <h4 className="[#FED330] font-bold text-xl mb-2">Əlaqə</h4>
                                <p className="text-gray-400">+994 (55) 000-00-00</p>
                                <p className="text-gray-400">info@alousta.az</p>
                                <p className="text-gray-400">Bakı, Azərbaycan</p>
                            </div>
                        </div>

                        {/* Нижняя линия и копирайт */}
                        <div className="pt-8 border-t border-gray-700 flex flex-col md:flex-row justify-between items-center gap-4">
                            <div className="text-gray-500 text-sm">
                                © 2026 Alo Usta. Bütün hüquqlar qorunur.
                            </div>
                            <div className="flex gap-6">
                                {/* Соцсети (заглушки) */}
                                <div className="w-6 h-6 bg-gray-600 rounded-full hover:bg-[#FED330] cursor-pointer transition-all"></div>
                                <div className="w-6 h-6 bg-gray-600 rounded-full hover:bg-[#FED330] cursor-pointer transition-all"></div>
                                <div className="w-6 h-6 bg-gray-600 rounded-full hover:bg-[#FED330] cursor-pointer transition-all"></div>
                            </div>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default MyOrdersPage;