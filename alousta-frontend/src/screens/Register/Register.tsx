import { useState } from "react";
import { Button } from "../../components/ui/button";

export const Register = () => {
    const role = localStorage.getItem("selectedRole") || "CUSTOMER";
    const isMaster = role === "MASTER";

    // --- СОСТОЯНИЯ ДАННЫХ ---
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [birthDate, setBirthDate] = useState("");
    const [phonePrefix, setPhonePrefix] = useState("050");
    const [phoneNum, setPhoneNum] = useState("");
    const [category, setCategory] = useState("");
    const [area, setArea] = useState("");
    const [address, setAddress] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    // --- СИСТЕМНЫЕ СОСТОЯНИЯ ---
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [currentLang, setCurrentLang] = useState("AZ");
    const [isLangOpen, setIsLangOpen] = useState(false);
    const languages = ["AZ", "RU", "EN", "TR"];

    const translations: any = {
        AZ: {
            titleMaster: "Usta Qeydiyyatı",
            titleCustomer: "Müştəri Hesabı Yarat",
            descMaster: "Peşəkar xidmət təminatçıları şəbəkəmizə qoşulmaq üçün aşağıdakı xanaları doldurun.",
            descCustomer: "Usta axtarmağa vaxt itirməyin, ən yaxşı mütəxəssislərlə indi əlaqə qurun.",
            name: "Ad", surname: "Soyad", birth: "Doğum tarixi", phone: "Mobil Nömrə",
            category: "Xidmət Kateqoriyası", area: "Xidmət ərazisi", address: "Ünvan",
            pass: "Şifrə", passConfirm: "Şifrənin təkrarı", terms: "İstifadəçi şərtləri ilə razıyam",
            btnComplete: "Qeydiyyatı tamamla", btnHaveAcc: "Qeydiyyatım var", or: "və ya"
        },
        RU: {
            titleMaster: "Регистрация Мастера",
            titleCustomer: "Создать аккаунт Клиента",
            descMaster: "Заполните поля ниже, чтобы присоединиться к нашей сети профессионалов.",
            descCustomer: "Не тратьте время на поиск мастера, свяжитесь со специалистами прямо сейчас.",
            name: "Имя", surname: "Фамилия", birth: "Дата рождения", phone: "Мобильный номер",
            category: "Категория услуг", area: "Зона обслуживания", address: "Адрес",
            pass: "Пароль", passConfirm: "Повторите пароль", terms: "Я согласен с условиями",
            btnComplete: "Завершить регистрацию", btnHaveAcc: "У меня есть аккаунт", or: "или"
        },
        TR: {
            titleMaster: "Usta Kaydı",
            titleCustomer: "Müşteri Hesabı Oluştur",
            descMaster: "Profesyonel hizmet sağlayıcıları ağımıza katılmak için aşağıdaki alanları doldurun.",
            descCustomer: "Usta aramakla vakit kaybetmeyin, en iyi uzmanlarla şimdi iletişime geçin.",
            name: "İsim", surname: "Soyisim", birth: "Doğum tarihi", phone: "Cep Telefonu",
            category: "Hizmet Kategorisi", area: "Hizmet Bölgesi", address: "Adres",
            pass: "Şifre", passConfirm: "Şifre Tekrarı", terms: "Kullanım koşullarını kabul ediyorum",
            btnComplete: "Kaydı Tamamla", btnHaveAcc: "Hesabım var", or: "veya"
        },
        EN: {
            titleMaster: "Master Registration",
            titleCustomer: "Create Customer Account",
            descMaster: "Fill in the fields below to join our professional network.",
            descCustomer: "Don't waste time, connect with the best specialists now.",
            name: "First Name", surname: "Last Name", birth: "Birth Date", phone: "Mobile Number",
            category: "Service Category", area: "Service Area", address: "Address",
            pass: "Password", passConfirm: "Confirm Password", terms: "I agree to terms and privacy policy",
            btnComplete: "Complete Registration", btnHaveAcc: "I have an account", or: "or"
        }
    };

    const t = translations[currentLang] || translations["AZ"];
    const repairCategories = ["Santexnik", "Elektrik", "Kondisioner ustası", "Paltaryuyan təmiri", "Mebel ustası", "Kombi təmiri", "Soyuducu təmiri"];
    const locations = ["Bakı (Nərimanov r.)", "Bakı (Nəsimi r.)", "Bakı (Binəqədi r.)", "Bakı (Yasamal r.)", "Bakı (Xətai r.)", "Bakı (Səbail r.)", "Sumqayıt"];

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        // 1. Проверка паролей
        if (password !== confirmPassword) {
            setError("Şifrələr uyğun gəlmir!");
            setLoading(false);
            return;
        }

        const fullPhoneNumber = `+994${phonePrefix.slice(1)}${phoneNum}`;

        try {
            const requestData = {
                username: email.split('@')[0],
                email,
                password,
                phoneNumber: fullPhoneNumber,
                firstName,
                lastName,
                birthDate,
                role: isMaster ? "ROLE_MASTER" : "ROLE_CUSTOMER",
                category: isMaster ? category : null,
                serviceArea: isMaster ? area : null,
                address: !isMaster ? address : null
            };

            const res = await fetch('http://localhost:9091/auth/request-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestData)
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Xəta!");
            localStorage.setItem("pendingData", JSON.stringify(requestData));
            if (data.redirectUrl) {
                // Если прислал (авто-логин или не нужен OTP) - идем туда
                localStorage.setItem("token", data.token); // Сохраняем токен, если он есть
                window.location.href = data.redirectUrl;
            } else {
                // Если не прислал - идем на страницу ввода OTP (старый метод)
                window.location.href = `/verify-otp?email=${encodeURIComponent(email)}`;
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };
    return (
        <div className="bg-white w-full min-h-screen relative overflow-hidden font-['Poppins'] text-[#2D3436]">
            {/* Блок фонового SVG */}
            <div className="absolute right-0 top-[-5%] w-[65%] h-[110%] z-0 pointer-events-none">
                {isMaster ? (
                    /* SVG ДЛЯ MASTER */
                    <svg width="100%" height="100%" viewBox="0 0 990 1024" preserveAspectRatio="none" fill="none">
                        <path d="M597 317C597 72 374.5 55.1667 276.5 -15L1179.5 -39V1050L15 1063.5L347 925.5C537 838.7 453.5 683.333 432 606C406 465.2 597 415 597 317Z" fill="#FED94C"/>
                    </svg>
                ) : (
                    /* ТВОЙ НОВЫЙ SVG ДЛЯ CUSTOMER */
                    <svg width="100%" height="100%" viewBox="0 0 1005 1024" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <g filter="url(#filter0_d_201_3100)">
                            <path d="M641.8 693.5C641.8 938.5 488.8 977.333 390.8 1047.5H1179.8V-41.5L15.2998 -55L347.3 83C537.3 169.8 541.8 346.167 520.3 423.5C494.3 564.3 641.8 595.5 641.8 693.5Z" fill="#FED94C"/>
                        </g>
                        <defs>
                            <filter id="filter0_d_201_3100" x="-0.00019455" y="-57.3" width="1203.1" height="1141.1" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
                                <feFlood flood-opacity="0" result="BackgroundImageFix"/>
                                <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
                                <feOffset dx="4" dy="17"/>
                                <feGaussianBlur stdDeviation="9.65"/>
                                <feComposite in2="hardAlpha" operator="out"/>
                                <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"/>
                                <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_201_3100"/>
                                <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_201_3100" result="shape"/>
                            </filter>
                        </defs>
                    </svg>
                )}
            </div>

            {/* Изображение персонажа */}
            <img
                src={isMaster ? "/master-image.png" : "/customer-image.png"}
                className={`absolute z-10 object-contain object-right transition-all duration-500
                ${isMaster
                    ? "h-[120%] right-[180px] bottom-[-40%]"
                    : "h-[100%] right-[-230px] bottom-[-10%]"
                }`}
                alt="worker"
            />

            {/*  <img src={isMaster ? "/master-image.png" : "/customer-image.png"} className="absolute h-[120%] right-[180px] bottom-[-40%] z-10 object-contain object-right" alt="worker" /> */}

            <div className="relative z-20 w-full max-w-[1440px] mx-auto h-screen">
                <header className="absolute top-[18px] left-[50px] flex items-center">
                    <img className="w-[114.64px] h-[114px]" alt="Alo Usta Logo" src="/group-7067.png" />
                    <h1 className="ml-4 font-['Lexend'] font-bold text-[25px]">Alo Usta</h1>
                </header>

                <div className="absolute top-[68px] right-[50px] z-50">
                    <button onClick={() => setIsLangOpen(!isLangOpen)} className="text-[20px] font-medium flex items-center gap-1 bg-white px-3 py-1 rounded-lg border border-[#FED330]">
                        {currentLang} ⌵
                    </button>
                    {isLangOpen && (
                        <div className="absolute top-[40px] right-0 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden min-w-[60px]">
                            {languages.map(l => <div key={l} onClick={() => {setCurrentLang(l); setIsLangOpen(false)}} className="px-4 py-2 hover:bg-[#FFE273] cursor-pointer text-center font-medium">{l}</div>)}
                        </div>
                    )}
                </div>

                <h2 className="absolute top-[176px] left-[50px] font-semibold text-[45px] leading-[63px]">{isMaster ? t.titleMaster : t.titleCustomer}</h2>
                <p className="absolute top-[248px] left-[49px] w-[700px] text-[22px] leading-[33px] opacity-80">{isMaster ? t.descMaster : t.descCustomer}</p>

                {error && <p className="absolute top-[320px] left-[50px] text-red-500 font-bold bg-red-50 p-2 rounded-lg">{error}</p>}

                <form onSubmit={handleSubmit} className="absolute top-[384px] left-[50px] w-[770px] grid grid-cols-2 gap-x-[33px] gap-y-[30px]">

                    {/* ПЕРЕМЕННАЯ ЛОГИКА ДЛЯ ИМЕНИ И ФАМИЛИИ */}
                    {isMaster ? (
                        <div className="flex flex-col gap-2">
                            <label className="text-[17px] opacity-90">{t.name} & {t.surname}</label>
                            <div className="flex w-full h-[58px] border-2 border-[#FED330] rounded-[15px] overflow-hidden bg-white focus-within:border-black transition-colors">
                                <input value={firstName} onChange={e => setFirstName(e.target.value)} required className="w-1/2 h-full px-4 outline-none border-r border-[#FED330]/30" placeholder={t.name} />
                                <input value={lastName} onChange={e => setLastName(e.target.value)} required className="w-1/2 h-full px-4 outline-none" placeholder={t.surname} />
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="flex flex-col gap-2">
                                <label className="text-[17px] opacity-90">{t.name}</label>
                                <input value={firstName} onChange={e => setFirstName(e.target.value)} required className="w-full h-[58px] border-2 border-[#FED330] rounded-[15px] px-4 outline-none focus:border-black" placeholder={t.name} />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[17px] opacity-90">{t.surname}</label>
                                <input value={lastName} onChange={e => setLastName(e.target.value)} required className="w-full h-[58px] border-2 border-[#FED330] rounded-[15px] px-4 outline-none focus:border-black" placeholder={t.surname} />
                            </div>
                        </>
                    )}

                    <div className="flex flex-col gap-2">
                        <label className="text-[17px] opacity-90">Email</label>
                        <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full h-[58px] border-2 border-[#FED330] rounded-[15px] px-4 outline-none" placeholder="Email" />
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-[17px] opacity-90">{t.birth}</label>
                        <input type="date" value={birthDate} onChange={e => setBirthDate(e.target.value)} required className="w-full h-[58px] border-2 border-[#FED330] rounded-[15px] px-4 outline-none" />
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-[17px] opacity-90">{t.phone}</label>
                        <div className="flex gap-2">
                            <select value={phonePrefix} onChange={e => setPhonePrefix(e.target.value)} className="w-[85px] h-[58px] border-2 border-[#FED330] rounded-[15px] bg-white">
                                <option>050</option><option>051</option><option>055</option><option>070</option>
                            </select>
                            <input value={phoneNum} onChange={e => setPhoneNum(e.target.value.replace(/\D/g, '').slice(0, 7))} required className="flex-1 h-[58px] border-2 border-[#FED330] rounded-[15px] px-4 outline-none" placeholder="566 53 58" />
                        </div>
                    </div>

                    {isMaster ? (
                        <>
                            <div className="flex flex-col gap-2">
                                <label className="text-[17px] opacity-90">{t.category}</label>
                                <select value={category} onChange={e => setCategory(e.target.value)} required className="w-full h-[58px] border-2 border-[#FED330] rounded-[15px] bg-white px-4">
                                    <option value="">Seç</option>
                                    {repairCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                                </select>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[17px] opacity-90">{t.area}</label>
                                <select value={area} onChange={e => setArea(e.target.value)} required className="w-full h-[58px] border-2 border-[#FED330] rounded-[15px] bg-white px-4">
                                    <option value="">Seç</option>
                                    {locations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                                </select>
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col gap-2">
                            <label className="text-[17px] opacity-90">{t.address}</label>
                            <input value={address} onChange={e => setAddress(e.target.value)} required className="w-full h-[58px] border-2 border-[#FED330] rounded-[15px] px-4 outline-none" placeholder={t.address} />
                        </div>
                    )}

                    <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="h-[58px] border-2 border-[#FED330] rounded-[15px] px-4" placeholder={t.pass} />
                    <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required className="h-[58px] border-2 border-[#FED330] rounded-[15px] px-4" placeholder={t.passConfirm} />

                    <div className="col-span-2 flex flex-col gap-6 mt-2">
                        <div className="flex items-center gap-3">
                            <input type="checkbox" required id="terms" className="w-[18px] h-[18px] accent-[#FED330]" />
                            <label htmlFor="terms" className="text-[15px] opacity-80 cursor-pointer">{t.terms}</label>
                        </div>
                        <div className="flex gap-[33px]">
                            <Button type="submit" disabled={loading} className="w-full h-[58px] bg-[#FED330] hover:bg-black hover:text-[#FED330] text-black border border-black rounded-[15px] font-semibold text-[17px]">
                                {loading ? "..." : t.btnComplete}
                            </Button >

                            <Button  onClick={() => {
                                const role = localStorage.getItem("selectedRole") || "CUSTOMER";
                                const isMaster = role === "MASTER";
                                window.location.href = isMaster ? "/master-login" : "/customer-login";
                            }}
                                variant="outline" type="button" className="w-full h-[58px] border-2 border-[#FED330] rounded-[15px] bg-white font-semibold text-[17px]">
                                {t.btnHaveAcc}

                            </Button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};