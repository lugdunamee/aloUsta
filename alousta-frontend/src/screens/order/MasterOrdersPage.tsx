import React, { useState, useEffect, useRef } from 'react';
import {
    MapPin,
    CalendarDays,
    Tag,
    ArrowLeft,
    Heart,
    Wallet,
    Bell
} from 'lucide-react';
import api from "../../../axiosConfig";

const MasterOrdersPage = () => {
    const [myOffers, setMyOffers] = useState([]);
    const [loading, setLoading] = useState(true);

    // --- ЛОГИКА АВАТАРКИ И ИКОНОК ---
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
                localStorage.setItem("userAvatar", base64String);
            };
            reader.readAsDataURL(file);
        }
    };

    useEffect(() => {
        const fetchMyOffers = async () => {
            setLoading(true);
            const masterId = localStorage.getItem("userId");
            try {
                // Добавляем заголовок X-User-Id для предотвращения ошибки 400
                const response = await api.get("/api/v1/offers/my", {
                    headers: { "X-User-Id": masterId }
                });
                setMyOffers(response.data);
            } catch (error) {
                console.error("Təklifləri yükləmək alınmadı:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchMyOffers();
    }, []);

    const styles: { [key: string]: React.CSSProperties } = {
        container: { fontFamily: "'Poppins', sans-serif", background: "transparent", color: "#2D3436", width: "100%", minHeight: "100vh", display: "flex", flexDirection: "column" },
        header: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 50px", height: "100px", maxWidth: "1440px", margin: "0 auto", width: "100%", boxSizing: "border-box" },
        logoSection: { display: "flex", alignItems: "center", gap: "10px" },
        logoText: { fontFamily: "'Lexend', sans-serif", fontWeight: 700, fontSize: "20px" },
        navMenu: { display: "flex", gap: "40px" },
        navLink: { textDecoration: "none", color: "#2D3436", fontWeight: 500, fontSize: "18px" },
        activeLink: { fontWeight: 700, borderBottom: "2px solid #FED330" },
        userSection: { display: "flex", alignItems: "center", gap: "20px" },
        avatar: { width: "47px", height: "47px", borderRadius: "50%", border: "2px solid #FED330" },
        mainContent: { padding: "20px 50px", maxWidth: "1440px", margin: "0 auto", width: "100%", boxSizing: "border-box", flex: 1 },
        cardSection: { background: "#FEFDFD", border: "2px solid #FED330", borderRadius: "15px", padding: "40px", boxShadow: "0px 8px 25.5px rgba(0, 0, 0, 0.25)", minHeight: "60vh" },
        sectionTitle: { fontSize: "40px", fontWeight: 600, margin: "0 0 30px 0", display: "flex", alignItems: "center", gap: "15px" },
        grid: { display: "grid", gap: "25px", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))" },
        offerCard: { border: "1px solid #FED330", borderRadius: "15px", padding: "25px", background: "white", position: "relative" },
        priceTag: { display: "flex", alignItems: "center", gap: "8px", color: "#10B981", fontWeight: 700, fontSize: "22px", marginBottom: "10px" },
        statusBadge: { position: "absolute", top: "20px", right: "20px", padding: "6px 14px", borderRadius: "20px", fontSize: "12px", fontWeight: 700 },
        footer: { background: "#2D3436", color: "#FFFFFF", padding: "50px", marginTop: "auto", width: "100%" }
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

            <div style={styles.container} className="relative z-10">
                <header style={styles.header}>
                    <div style={styles.logoSection}>
                        <img src="/group-7067.png" alt="Alo Usta" style={{ width: "40px" }} />
                        <h1 style={styles.logoText}>Alo Usta</h1>
                    </div>
                    <nav style={styles.navMenu}>
                        <a href="/" style={styles.navLink}>Ana səhifə</a>
                        <a href="/master-dashboard" style={styles.navLink}>Yeni İşlər</a>
                        <a href="/master-orders" style={{...styles.navLink, ...styles.activeLink}}>İşlərim</a>
                    </nav>
                    <div style={styles.userSection}>
                        <span style={{fontSize: "18px", fontWeight: 500}}>AZ ⌵</span>
                        <div style={{display: "flex", gap: "15px", alignItems: "center"}}>
                            <Heart size={24} style={{cursor: "pointer", color: "#2D3436"}} />
                            <Wallet size={24} style={{cursor: "pointer", color: "#2D3436"}} />
                            <Bell size={24} style={{cursor: "pointer", color: "#2D3436"}} />
                        </div>
                        <div style={{position: 'relative', cursor: 'pointer'}} onClick={() => avatarInputRef.current?.click()}>
                            <img src={profileImage} alt="User" style={{...styles.avatar, objectFit: 'cover'}} />
                            <input
                                type="file"
                                ref={avatarInputRef}
                                onChange={handleAvatarChange}
                                accept="image/jpeg,image/png"
                                style={{display: 'none'}}
                            />
                        </div>
                    </div>
                </header>

                <main style={styles.mainContent}>
                    <section style={styles.cardSection}>
                        <h2 style={styles.sectionTitle}>
                            <ArrowLeft
                                size={35}
                                onClick={() => window.location.href="/master-dashboard"}
                                style={{cursor: "pointer", color: "#FED330"}}
                            />
                            Mənim Təkliflərim
                        </h2>

                        {loading ? (
                            <p style={{fontSize: "20px", opacity: 0.6}}>Yüklənir...</p>
                        ) : myOffers.length === 0 ? (
                            <div style={{textAlign: "center", padding: "100px", fontSize: "20px", opacity: 0.5}}>
                                Hələ ki, heç bir təklif göndərməmisiniz.
                            </div>
                        ) : (
                            <div style={styles.grid}>
                                {myOffers.map((offer: any) => (
                                    <div key={offer.id} style={styles.offerCard}>
                                        <div style={{
                                            ...styles.statusBadge,
                                            backgroundColor: offer.isAccepted ? "#D1FAE5" : "#FEF3C7",
                                            color: offer.isAccepted ? "#065F46" : "#92400E"
                                        }}>
                                            {offer.isAccepted ? "Qəbul edildi" : "Gözləmədə"}
                                        </div>

                                        <div style={styles.priceTag}>
                                            <Tag size={22} /> {offer.price} AZN
                                        </div>

                                        <h3 style={{fontSize: "18px", fontWeight: 600, marginBottom: "10px"}}>
                                            Sifariş #{offer.requestId}
                                        </h3>

                                        <p style={{fontStyle: "italic", opacity: 0.8, marginBottom: "20px", fontSize: "15px"}}>
                                            "{offer.comment || "Şərh qейд edilməyib"}"
                                        </p>

                                        <div style={{display: "flex", flexWrap: "wrap", gap: "15px", opacity: 0.7, fontSize: "14px", borderTop: "1px solid #eee", paddingTop: "15px"}}>
                                            <span style={{display: "flex", alignItems: "center", gap: "5px"}}>
                                                <CalendarDays size={16} /> {offer.proposedDate}
                                            </span>
                                            <span>⏰ {offer.proposedTime}</span>
                                            <span style={{display: "flex", alignItems: "center", gap: "5px"}}>
                                                <MapPin size={16} /> Ünvan qeyd edilməyib
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </main>

                <footer style={styles.footer}>
                    <div style={{display: "flex", justifyContent: "space-between", maxWidth: "1440px", margin: "0 auto"}}>
                        <div>
                            <h1 style={styles.logoText}>Alo Usta</h1>
                            <p style={{opacity: 0.7}}>Münasib qiymət və keyfiyyətli işlə evinizə rahatlıq bəxş edirik.</p>
                        </div>
                        <div>
                            <h4 style={{color: "#FED330", marginBottom: "15px"}}>Faydalı Linklər</h4>
                            <ul style={{listStyle: "none", padding: 0, opacity: 0.8, lineHeight: "2"}}>
                                <li>Ana səhifə</li>
                                <li>Yeni İşlər</li>
                                <li>İşlərim</li>
                            </ul>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
};

export default MasterOrdersPage;