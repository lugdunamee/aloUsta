import React, { useState, useEffect, useRef } from 'react';
import { MapPin, CalendarDays, Send, XCircle } from 'lucide-react';
import api from "../../../axiosConfig";

// 1. Определяем интерфейс данных
interface Order {
    id: number;
    title: string;
    desc: string;
    dist: string;
    date: string;
}

const MasterDashboard = () => {
    // 2. Стейты для данных
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(0); // было без setCurrentPage
    const [totalPages, setTotalPages] = useState(0);
    const touchStartRef = useRef(0);
    // --- ЛОГИКА ВЫБОРА И ПОЛЕЙ ФОРМЫ (НОВОЕ) ---
    const [selectedRequestId, setSelectedRequestId] = useState<number | null>(null);
    const [price, setPrice] = useState("");
    const [offerDate, setOfferDate] = useState("");
    const [offerTime, setOfferTime] = useState("");
    const [comment, setComment] = useState("");

    // --- ЛОГИКА АВАТАРКИ ---
    const avatarInputRef = useRef<HTMLInputElement>(null);
    const [profileImage, setProfileImage] = useState(() => {
        if (typeof window !== "undefined" && window.localStorage) {
            return localStorage.getItem("userAvatar") || "/group-7067.png";
        }
        return "/group-7067.png";
    });

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();

            reader.onloadend = () => {
                const base64String = reader.result as string;
                setProfileImage(base64String);

                if (typeof window !== "undefined" && window.localStorage) {
                    localStorage.setItem("userAvatar", base64String);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    // 3. Загрузка данных с сервера
    useEffect(() => {
        const fetchMySpecializedOrders = async () => {
            setLoading(true);
            try {
                // Заменяем старый URL на новый с параметрами страницы
                const response = await api.get(`/api/v1/requests/all?page=${currentPage}&size=5`);
                console.log("Данные из базы:", response.data);

                // Данные теперь берем из .content, так как бэкенд шлет объект Page
                const pageData = response.data.content || [];

                const mappedOrders = pageData.map((req: any) => ({
                    id: req.id,
                    title: req.title || `Sifariş #${req.id}`,
                    desc: req.description || "Təsvir yoxdur",
                    dist: "Məsafə hesablanır...",
                    date: req.createdAt ? new Date(req.createdAt).toLocaleDateString() : "Tarix qeyd edilməyib"
                }));

                setOrders(mappedOrders);

                // Добавляем сохранение общего количества страниц
                setTotalPages(response.data.totalPages || 0);

            } catch (error) {
                console.error("Sifarişləri yükləmək alınmadı:", error);
            } finally {
                setLoading(false);
            }
        };


        fetchMySpecializedOrders().catch(console.error);
    }, [currentPage]);


    // --- ФУНКЦИЯ ОТПРАВКИ ТЕКЛИФА (НОВОЕ) ---
    const handleSubmitOffer = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedRequestId) {
            alert("Lütfən, əvvəlcə siyahıdan bir sifariş seçin!");
            return;
        }

        // Проверяем несколько вариантов ключей, которые могли быть использованы при логине
        const masterId = localStorage.getItem("userId") ||
            localStorage.getItem("id") ||
            localStorage.getItem("user_id");

        if (!masterId) {
            // Выводим в консоль всё, что есть в localStorage, чтобы вы могли увидеть ошибку
            console.warn("LocalStorage keys found:", Object.keys(localStorage));
            alert("Sizin ID tapılmadı. Xahiş olunur yenidən daxil olun (Login edin).");
            // Можно добавить редирект на страницу логина:
            // window.location.href = "/login";
            return;
        }
        try {
            await api.post(`/api/v1/offers/send/${selectedRequestId}`, {
                price: price,
                proposedDate: offerDate,
                proposedTime: offerTime,
                comment: comment
            }
                , {
                    // ОБЯЗАТЕЛЬНО передаем заголовок здесь!
                    headers: { "X-User-Id": masterId }
                });

            alert("Təklifiniz uğurla göndərildi!");
            // Очистка формы
            setPrice("");
            setOfferDate("");
            setOfferTime("");
            setComment("");
            setSelectedRequestId(null);
        } catch (error) {
            console.error("Göndərmə xətası:", error);
            alert("Təklif göndərilərkən xəta baş verdi.");
        }
    };

    // Стили (твои, без изменений)
    const styles: { [key: string]: React.CSSProperties } = {
        container: { fontFamily: "'Poppins', sans-serif", background: "#FFFFFF", color: "#2D3436", width: "100%", minHeight: "100vh", display: "flex", flexDirection: "column" },
        header: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 50px", height: "100px", maxWidth: "1440px", margin: "0 auto", width: "100%", boxSizing: "border-box" },
        logoSection: { display: "flex", alignItems: "center", gap: "10px" },
        logoText: { fontFamily: "'Lexend', sans-serif", fontWeight: 700, fontSize: "20px" },
        navMenu: { display: "flex", gap: "40px" },
        navLink: { textDecoration: "none", color: "#2D3436", fontWeight: 500, fontSize: "18px" },
        activeLink: { fontWeight: 700, borderBottom: "2px solid #FED330" },
        userSection: { display: "flex", alignItems: "center", gap: "20px" },
        avatar: { width: "47px", height: "47px", borderRadius: "50%", border: "2px solid #FED330" },
        mainContent: { display: "flex", gap: "20px", padding: "20px 50px", maxWidth: "1440px", margin: "0 auto", width: "100%", boxSizing: "border-box", flex: 1 },
        cardSection: { flex: 1, background: "#FEFDFD", border: "2px solid #FED330", borderRadius: "15px", padding: "30px", boxShadow: "0px 8px 25.5px rgba(0, 0, 0, 0.25)" },
        sectionTitle: { fontSize: "40px", fontWeight: 600, margin: "0 0 30px 0" },
        ordersGrid: { display: "grid", gap: "20px" },
        orderCard: { border: "1px solid #FED330", borderRadius: "15px", padding: "20px", cursor: "pointer", transition: "all 0.2s ease" },
        orderCardTitle: { fontSize: "20px", margin: "0 0 10px 0" },
        description: { fontStyle: "italic", opacity: 0.8, margin: "0 0 15px 0" },
        orderMeta: { display: "flex", gap: "20px", opacity: 0.7, fontSize: "16px" },
        formGroup: { marginBottom: "20px" },
        label: { display: "block", marginBottom: "8px", opacity: 0.9 },
        input: { width: "100%", padding: "15px", border: "2px solid #FED330", borderRadius: "15px", boxSizing: "border-box" },
        formActions: { display: "flex", gap: "20px", marginTop: "30px" },
        btnSubmit: { padding: "15px 30px", borderRadius: "15px", fontWeight: 600, cursor: "pointer", border: "none", flex: 1, background: "#FED330", color: "#2D3436", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" },
        btnCancel: { padding: "15px 30px", borderRadius: "15px", fontWeight: 600, cursor: "pointer", border: "2px solid #FED330", flex: 1, background: "transparent", color: "#2D3436", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" },
        footer: { background: "#2D3436", color: "#FFFFFF", padding: "50px", marginTop: "auto", width: "100%", boxSizing: "border-box" },
        footerContent: { display: "flex", justifyContent: "space-between", gap: "40px", maxWidth: "1440px", margin: "0 auto" },
        footerText: { opacity: 0.7, maxWidth: "300px" },
        footerLinks: { listStyle: "none", padding: 0, opacity: 0.8 },
        footerTitle: { color: "#FED330", opacity: 0.7 }
    };

    return (
        <>
            <div
                className="fixed top-0 left-0 w-full h-full z-0"
                style={{
                    backgroundImage: "url('/image.svg')",
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                    pointerEvents: 'none',
                }}
            />
            <div style={styles.container}>
                <header style={styles.header}>
                    <div style={styles.logoSection}>
                        <img src="/group-7067.png" alt="Alo Usta" style={{ width: "40px" }} />
                        <h1 style={styles.logoText}>Alo Usta</h1>
                    </div>
                    <nav style={styles.navMenu}>
                        {/* Ссылка на главную */}
                        <a href="/" style={styles.navLink}>
                            Ana səhifə
                        </a>

                        {/* Текущая страница (активная) */}
                        <a
                            href="/master-dashboard"
                            style={{...styles.navLink, ...styles.activeLink}}
                        >
                            Yeni İşlər
                        </a>

                        {/* Твоя новая кнопка "İşlərim" */}
                        <a
                            href="/master-orders"
                            className="hover:text-yellow-600 transition-all"
                            style={styles.navLink}
                            onClick={(e) => {
                                e.preventDefault();
                                window.location.href = "/master-orders";
                            }}
                        >
                            İşlərim
                        </a>
                    </nav>
                    <div style={styles.userSection}>
                        <span>AZ ⌵</span>
                        <button>🔔</button>
                        <div style={{position: 'relative', cursor: 'pointer'}} onClick={() => avatarInputRef.current?.click()}>
                            <img src={profileImage} alt="User" style={{...styles.avatar, objectFit: 'cover'}} />
                            <input type="file" ref={avatarInputRef} onChange={handleAvatarChange} accept="image/jpeg,image/png" style={{display: 'none'}} />
                        </div>
                    </div>
                </header>

                <main style={styles.mainContent}>
                    {/* Orders List */}
                    <section style={styles.cardSection}>
                        <h2 style={styles.sectionTitle}>Yeni Sifarişlər</h2>
                        {loading ? (
                            <p>Yüklənir...</p>
                        ) : orders.length === 0 ? (
                            <p>Yeni sifariş yoxdur.</p>
                        ) : (
                            <>
                            <div style={styles.ordersGrid}
                                 onTouchStart={(e) => touchStartRef.current = e.touches[0].clientX}
                                 onTouchEnd={(e) => {
                                     const touchEnd = e.changedTouches[0].clientX;
                                     const diff = touchStartRef.current - touchEnd;
                                     // Если свайп влево — следующая страница
                                     if (diff > 70 && currentPage < totalPages - 1) setCurrentPage(prev => prev + 1);
                                     // Если свайп вправо — предыдущая
                                     if (diff < -70 && currentPage > 0) setCurrentPage(prev => prev - 1);
                                 }}
                            >

                                {orders.map(order => (
                                    <div
                                        key={order.id}
                                        onClick={() => setSelectedRequestId(order.id)}
                                        style={{
                                            ...styles.orderCard,
                                            // Подсветка выбранной карточки
                                            borderColor: selectedRequestId === order.id ? "#2D3436" : "#FED330",
                                            borderWidth: selectedRequestId === order.id ? "3px" : "1px",
                                            background: selectedRequestId === order.id ? "#FFF9E6" : "transparent"
                                        }}
                                    >
                                        <h3 style={styles.orderCardTitle}>{order.title} {selectedRequestId === order.id && "✅"}</h3>
                                        <p style={styles.description}>{order.desc}</p>
                                        <div style={styles.orderMeta}>
                                            <span style={{display: "flex", alignItems: "center", gap: "5px"}}><MapPin size={18} /> {order.dist}</span>
                                            <span style={{display: "flex", alignItems: "center", gap: "5px"}}><CalendarDays size={18} /> {order.date}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        {/* ВОТ СЮДА ВСТАВЛЯЙ ТОЧКИ: */}
                        {totalPages > 1 && (
                            <div style={{ display: "flex", justifyContent: "center", gap: "10px", marginTop: "20px" }}>
                        {Array.from({ length: totalPages }).map((_, i) => (
                            <button
                                key={i}
                                onClick={() => setCurrentPage(i)}
                                style={{
                                    width: "12px", height: "12px", borderRadius: "50%", border: "none",
                                    backgroundColor: currentPage === i ? "#2D3436" : "#FED330",
                                    cursor: "pointer", transition: "0.3s",
                                    transform: currentPage === i ? "scale(1.2)" : "scale(1)"
                                }}
                            />
                        ))}
            </div>
            )}
        </>
                        )}
                    </section>

                    {/* Offer Form */}
                    <section style={styles.cardSection}>
                        <h2 style={styles.sectionTitle}>
                            {selectedRequestId ? `Təklif (#${selectedRequestId})` : "Təklif Formu"}
                        </h2>
                        <form onSubmit={handleSubmitOffer}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Xidmət haqqı aralığı (AZN)</label>
                                <input
                                    type="text"
                                    placeholder="Məsələn: 20 - 40"
                                    style={styles.input}
                                    value={price}
                                    onChange={(e) => setPrice(e.target.value)}
                                    required
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Gələ biləcəyiniz tarix</label>
                                <input
                                    type="date"
                                    style={styles.input}
                                    value={offerDate}
                                    onChange={(e) => setOfferDate(e.target.value)}
                                    required
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Gələ biləcəyiniz saat</label>
                                <input
                                    type="time"
                                    style={styles.input}
                                    value={offerTime}
                                    onChange={(e) => setOfferTime(e.target.value)}
                                    required
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Təklifiniz haqqında qeyд</label>
                                <textarea
                                    placeholder="Görüləcək işlə bağlı detalları bura yaza bilərsiniz..."
                                    style={{...styles.input, height: "100px"}}
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                ></textarea>
                            </div>
                            <div style={styles.formActions}>
                                <button
                                    type="submit"
                                    style={{...styles.btnSubmit, opacity: selectedRequestId ? 1 : 0.6}}
                                    disabled={!selectedRequestId}
                                >
                                    <Send size={18} /> Təklifi Göndər
                                </button>
                                <button
                                    type="button"
                                    style={styles.btnCancel}
                                    onClick={() => {
                                        setSelectedRequestId(null);
                                        setPrice(""); setOfferDate(""); setOfferTime(""); setComment("");
                                    }}
                                >
                                    <XCircle size={18} /> İmtina et
                                </button>
                            </div>
                        </form>
                    </section>
                </main>

                <footer style={styles.footer}>
                    <div style={styles.footerContent}>
                        <div style={styles.footerText}>
                            <h1 style={styles.logoText}>Alo Usta</h1>
                            <p>Münasib qiymət və keyfiyyətli işlə evinizə rahatlıq bəxş edirik.</p>
                        </div>
                        <div>
                            <h4 style={styles.footerTitle}>Faydalı Linklər</h4>
                            <ul style={styles.footerLinks}>
                                <li>Ana səhifə</li>
                                <li>Yeni İşlər</li>
                                <li>İşlərim</li>
                            </ul>
                        </div>
                        <div>
                            <h4 style={styles.footerTitle}>Əлаqə</h4>
                            <p>E-poçt: info@alousta.az</p>
                            <p>Ünvan: Nərimanov r., Məmməd Araz 20</p>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
};

export default MasterDashboard;