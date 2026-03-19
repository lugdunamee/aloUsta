import React, { useState, useEffect } from 'react';
import { MapPin, CalendarDays, Send, XCircle } from 'lucide-react';
// 1. Определяем интерфейс данных
interface Order {
    id: number;
    title: string;
    desc: string;
    dist: string;
    date: string;
}

const MasterDashboard = () => {
    // 2. Стейт для заказов (изначально пустой массив)
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    // 3. Имитация загрузки данных с сервера
    useEffect(() => {
        setTimeout(() => {
            const fetchedOrders: Order[] = [
                { id: 1, title: "Santexnik xidməti", desc: "Mətbəxdə kran sızdırır, dəyişilməlidir.", dist: "2 km", date: "Bu gün, 14:30" },
                { id: 2, title: "Santexnik xidməti", desc: "Hamam otağında duş kabinasının quraşdırılması", dist: "4.5 km", date: "Bu gün, 19:00" },
                { id: 3, title: "Santexnik xidməti", desc: "Su borularında yaranmış tıxanmanın təmizlənməsi", dist: "1.2 km", date: "Sabah, 10:30" },
            ];
            setOrders(fetchedOrders);
            setLoading(false);
        }, 1000); // имитация задержки 1 сек
    }, []);

    // Стили (те же, с типизацией)
    const styles: { [key: string]: React.CSSProperties } = {
        container: { fontFamily: "'Poppins', sans-serif", background: "#FFFFFF", color: "#2D3436", maxWidth: "1440px", margin: "0 auto" },
        header: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 50px", height: "100px" },
        logoSection: { display: "flex", alignItems: "center", gap: "10px" },
        logoText: { fontFamily: "'Lexend', sans-serif", fontWeight: 700, fontSize: "20px" },
        navMenu: { display: "flex", gap: "40px" },
        navLink: { textDecoration: "none", color: "#2D3436", fontWeight: 500, fontSize: "18px" },
        activeLink: { fontWeight: 700, borderBottom: "2px solid #FED330" },
        userSection: { display: "flex", alignItems: "center", gap: "20px" },
        avatar: { width: "47px", height: "47px", borderRadius: "50%", border: "2px solid #FED330" },
        mainContent: { display: "flex", gap: "20px", padding: "20px 50px" },
        cardSection: { flex: 1, background: "#FEFDFD", border: "2px solid #FED330", borderRadius: "15px", padding: "30px", boxShadow: "0px 8px 25.5px rgba(0, 0, 0, 0.25)" },
        sectionTitle: { fontSize: "40px", fontWeight: 600, margin: "0 0 30px 0" },
        ordersGrid: { display: "grid", gap: "20px" },
        orderCard: { border: "1px solid #FED330", borderRadius: "15px", padding: "20px" },
        orderCardTitle: { fontSize: "20px", margin: "0 0 10px 0" },
        description: { fontStyle: "italic", opacity: 0.8, margin: "0 0 15px 0" },
        orderMeta: { display: "flex", gap: "20px", opacity: 0.7, fontSize: "16px" },
        formGroup: { marginBottom: "20px" },
        label: { display: "block", marginBottom: "8px", opacity: 0.9 },
        input: { width: "100%", padding: "15px", border: "2px solid #FED330", borderRadius: "15px", boxSizing: "border-box" },
        formActions: { display: "flex", gap: "20px", marginTop: "30px" },
        btnSubmit: { padding: "15px 30px", borderRadius: "15px", fontWeight: 600, cursor: "pointer", border: "none", flex: 1, background: "#FED330", color: "#2D3436", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" },
        btnCancel: { padding: "15px 30px", borderRadius: "15px", fontWeight: 600, cursor: "pointer", border: "2px solid #FED330", flex: 1, background: "transparent", color: "#2D3436", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" },
        footer: { background: "#2D3436", color: "#FFFFFF", padding: "50px", marginTop: "50px" },
        footerContent: { display: "flex", justifyContent: "space-between", gap: "40px" },
        footerText: { opacity: 0.7, maxWidth: "300px" },
        footerLinks: { listStyle: "none", padding: 0, opacity: 0.8 },
        footerTitle: { color: "#FED330", opacity: 0.7 }
    };

    return (
        <> {/* <--- ОТКРЫВАЮЩИЙ ФРАГМЕНТ */}
            <div
                className="fixed top-0 left-0 w-full h-full z-0"
                style={{
                    backgroundImage: "url('/image.svg')",
                    backgroundSize: '100% 100%',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                    pointerEvents: 'none',
                }}
            />
            <div style={styles.container}>
                {/* Header */}
                <header style={styles.header}>
                    <div style={styles.logoSection}>
                        <img src="/group-7067.png" alt="Alo Usta" style={{ width: "40px" }} />
                        <h1 style={styles.logoText}>Alo Usta</h1>
                    </div>
                    <nav style={styles.navMenu}>
                        <a href="#" style={styles.navLink}>Ana səhifə</a>
                        <a href="#" style={{...styles.navLink, ...styles.activeLink}}>Yeni İşlər</a>
                        <a href="#" style={styles.navLink}>İşlərim</a>
                    </nav>
                    <div style={styles.userSection}>
                        <span>AZ ⌵</span>
                        <button>🔔</button>
                        <img src="/group-7067.png" alt="User" style={styles.avatar} />
                    </div>
                </header>

                {/* Main Content */}
                <main style={styles.mainContent}>
                    {/* Orders List */}
                    <section style={styles.cardSection}>
                        <h2 style={styles.sectionTitle}>Yeni Sifarişlər</h2>

                        {loading ? (
                            <p>Yüklənir...</p>
                        ) : orders.length === 0 ? (
                            <p>Yeni sifariş yoxdur.</p>
                        ) : (
                            <div style={styles.ordersGrid}>
                                {orders.map(order => (
                                    <div key={order.id} style={styles.orderCard}>
                                        <h3 style={styles.orderCardTitle}>{order.title}</h3>
                                        <p style={styles.description}>{order.desc}</p>
                                        <div style={styles.orderMeta}>
                                            <span style={{display: "flex", alignItems: "center", gap: "5px"}}><MapPin size={18} /> {order.dist}</span>
                                            <span style={{display: "flex", alignItems: "center", gap: "5px"}}><CalendarDays size={18} /> {order.date}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Offer Form */}
                    <section style={styles.cardSection}>
                        <h2 style={styles.sectionTitle}>Təklif Formu</h2>
                        <form>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Xidmət haqqı aralığı (AZN)</label>
                                <input type="text" placeholder="Məsələn: 20 - 40" style={styles.input} />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Gələ biləcəyiniz tarix</label>
                                <input type="date" style={styles.input} />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Gələ biləcəyiniz saat</label>
                                <input type="time" style={styles.input} />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Təklifiniz haqqında qeyd</label>
                                <textarea placeholder="Görüləcək işlə bağlı detalları bura yaza bilərsiniz..." style={{...styles.input, height: "100px"}}></textarea>
                            </div>
                            <div style={styles.formActions}>
                                <button type="submit" style={styles.btnSubmit}>
                                    <Send size={18} /> Təklifi Göndər
                                </button>
                                <button type="button" style={styles.btnCancel}>
                                    <XCircle size={18} /> İmtina et
                                </button>
                            </div>
                        </form>
                    </section>
                </main>

                {/* Footer */}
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
                            <h4 style={styles.footerTitle}>Əlaqə</h4>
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