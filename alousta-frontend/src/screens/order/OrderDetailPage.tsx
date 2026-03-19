import { useState, useEffect } from "react";
import {
    ChevronRight, Star, Heart, Wallet, Bell,
    FileText, CreditCard, ArrowLeft,
    Search, CheckCircle, Truck, Wrench, Flag, Clock
} from "lucide-react";
import api from "../../../axiosConfig.ts";

const OrderDetailPage = () => {
    const orderId = window.location.pathname.split("/").pop();

    // Сразу ставим начальные данные, чтобы не было белого экрана
    const [order, setOrder] = useState<any>({
        id: orderId || "---",
        masterName: "Yüklənir...",
        masterRating: "0.0",
        serviceType: "...",
        address: "...",
        time: "...",
        description: "Məlumat alınır...",
        price: "0.00 AZN",
        paymentMethod: "...",
        statusIndex: 0
    });

    const profileImage = localStorage.getItem("userAvatar") || "/avatar.png";

    // Статусы с исправленными иконками (Wrench вместо Tool)
    const statuses = [
        { label: "Gözləmədə", icon: Clock },
        { label: "Baxılır", icon: Search },
        { label: "Təsdiqləndi", icon: CheckCircle },
        { label: "Yoldadır", icon: Truck },
        { label: "İş icra olunur", icon: Wrench },
        { label: "Tamamlandı", icon: Flag }
    ];

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const response = await api.get(`/api/v1/orders/${orderId}`);
                if (response.data) {
                    const serverData = response.data;
                    setOrder({
                        id: serverData.orderId,
                        // Теперь берем адрес из ответа сервера, а не пишем заглушку
                        address: serverData.address || "Ünvan qeyd olunmayıb",

                        // Берем название категории (Soyuducu ustası) из сервера
                        serviceType: serverData.categoryName || "Məişət xidməti",

                        masterName: serverData.masterName || "Məlumat yoxdur",
                        masterRating: serverData.masterRating || "0.0",
                        time: `${serverData.proposedDate} / ${serverData.proposedTime}`,
                        description: serverData.orderDetails,
                        price: `${serverData.price} AZN`,
                        paymentMethod: "Nağd / Kart",
                        statusIndex: serverData.statusIndex
                    });
                }
            } catch (error) {
                console.error("Bэкэнд xətası:", error);
                // В случае ошибки ставим дефолтные значения (Hardcoded),
                // ТУТ НЕЛЬЗЯ использовать serverData или data, так как запроса не было
                setOrder({
                    id: orderId || "---",
                    masterName: "Ad Soyad (Gözlemedə)",
                    masterRating: "Yüklınir",
                    serviceType: "Santexnik",
                    address: "Mılumat Yoxdur",
                    time: "Vaxt təyin edilməyib",
                    description: " Usta axtarışı ",
                    price: "25.00 AZN",
                    paymentMethod: "Məlum deyil",
                    statusIndex: 0
                });
            }
        };
        fetchOrder().catch(console.error);
    }, [orderId]);

    return (
        <div className="min-h-screen bg-white font-sans relative overflow-x-hidden">
            <div
                className="fixed inset-0 z-0"
                style={{
                    backgroundImage: "url('/image.svg')",
                    backgroundSize: '100% 100%',
                    backgroundRepeat: 'no-repeat',
                    pointerEvents: 'none',
                }}
            />

            <div className="relative z-10 flex flex-col">
                <header className="w-full px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <img src="/group-7067.png" alt="Logo" className="h-10" />
                        <span className="text-3xl font-bold">Alo Usta</span>
                    </div>
                    <nav className="flex gap-6 text-lg text-black">
                        <span className="cursor-pointer" onClick={() => window.location.href = '/'}>Ana səhifə</span>
                        <span className="cursor-pointer" onClick={() => window.location.href = '/create-order'}>Yeni Sifariş Yarat</span>
                        <span className="font-bold border-b-2 border-[#FED330] cursor-pointer">Sifarişlərim</span>
                    </nav>
                    <div className="flex items-center gap-4">
                        <div className="flex gap-3">
                            {[Heart, Wallet, Bell].map((Icon, i) => (
                                <div key={i} className="p-2.5 rounded-full bg-[#FED330] text-black">
                                    <Icon size={24} className="cursor-pointer" />
                                </div>
                            ))}
                        </div>
                        <img src={profileImage} className="w-12 h-12 rounded-full border-2 border-[#FED330] object-cover" alt="User" />
                    </div>
                </header>

                <main className="max-w-[1200px] mx-auto w-full px-6 py-10">
                    <nav className="flex items-center gap-2 text-xl opacity-70 mb-6 text-black">
                        <span className="cursor-pointer" onClick={() => window.location.href = '/customer-orders'}>Sifarişlərim</span>
                        <ChevronRight size={20} />
                        <span className="text-black">Sifariş Detalı</span>
                    </nav>

                    <button onClick={() => window.history.back()} className="flex items-center gap-2 border border-gray-300 rounded-xl px-4 py-2 mb-8 bg-white shadow-sm text-black">
                        <ArrowLeft size={18} /> Sifarişlərimə qayıt
                    </button>

                    <h1 className="text-5xl font-bold mb-2 text-black">Sifariş Detalı</h1>
                    <p className="text-xl opacity-60 mb-12 text-black">Sifariş №{order.id}</p>

                    <div className="mb-20 px-4">
                        <div className="flex justify-between mb-6">
                            {statuses.map((s, i) => {
                                const Icon = s.icon;
                                return <Icon key={i} size={35} className={i <= order.statusIndex ? "text-black" : "text-gray-300"} />;
                            })}
                        </div>
                        <div className="relative w-full h-1.5 bg-gray-200 rounded-full">
                            <div
                                className="absolute h-full bg-[#FED330] transition-all duration-500 rounded-full"
                                style={{ width: `${(order.statusIndex / (statuses.length - 1)) * 100}%` }}
                            />
                        </div>
                        <div className="flex justify-between mt-4">
                            {statuses.map((s, i) => (
                                <div key={i} className={`text-sm font-medium w-24 text-center ${i <= order.statusIndex ? "text-black" : "text-gray-400"}`}>
                                    {s.label}
                                </div>
                            ))}
                        </div>
                    </div>

                    <section className="bg-white border-2 border-[#FED330] rounded-[24px] p-6 mb-8 flex items-center justify-between shadow-sm">
                        <div className="flex items-center gap-6">
                            <img src="/master.png" alt="M" className="w-20 h-20 rounded-full border-2 border-[#FED330] object-cover" />
                            <div>
                                <h3 className="text-2xl font-bold text-black">Usta: {order.masterName}</h3>
                                <div className="flex items-center gap-1 text-yellow-500 mt-1">
                                    <Star size={18} fill="currentColor" />
                                    <span className="text-gray-600 font-medium ml-1">{order.masterRating} / 5.0</span>
                                </div>
                            </div>
                        </div>
                        <button className="border-2 border-[#FFE273] rounded-xl px-10 py-2.5 font-bold text-black hover:bg-[#FFE273]">
                            Profilə bax
                        </button>
                    </section>

                    <div className="space-y-6">
                        <div className="bg-white border-2 border-[#FED330] rounded-[24px] p-8">
                            <h4 className="text-2xl font-bold mb-6 flex items-center gap-2 text-black">
                                <FileText className="text-[#FED330]" /> Sifariş Məlumatları
                            </h4>
                            <div className="space-y-4 text-lg text-black">
                                <p><strong>Xidmət:</strong> {order.serviceType}</p>
                                <p><strong>Ünvan:</strong> {order.address}</p>
                                <p><strong>Gəliş vaxtı:</strong> {order.time}</p>
                                <p><strong>Təsvir:</strong> {order.description}</p>
                            </div>
                        </div>

                        <div className="bg-white border-2 border-[#FED330] rounded-[24px] p-8">
                            <h4 className="text-2xl font-bold mb-6 flex items-center gap-2 text-black">
                                <CreditCard className="text-[#FED330]" /> Ödəniş Məlumatı
                            </h4>
                            <div className="space-y-4 text-lg text-black">
                                <p><strong>Xidmət haqqı:</strong> {order.price}</p>
                                <p><strong>Ödəniş növü:</strong> {order.paymentMethod}</p>
                                <div className="pt-4 border-t border-dashed mt-4 text-2xl font-black">
                                    Cəmi: {order.price}
                                </div>
                            </div>
                        </div>
                    </div> <div className="mt-16 flex justify-center">
                    <button
                        style={{
                            width: '520px',
                            height: '60px',
                            filter: 'drop-shadow(0px 4.37513px 8.20336px rgba(0, 0, 0, 0.25))'
                        }}
                        className="bg-[#FED330] text-black font-bold text-xl rounded-[15px] hover:bg-[#e6be2c] transition-all active:scale-95"
                    >
                        Ustanı qiymətləndir
                    </button>
                </div>
                </main>

            </div>
        </div>
    );
};

export default OrderDetailPage;