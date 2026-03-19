import { useState } from "react";
import { Button } from "../../components/ui/button";
import { MasterForgotModal } from "./MasterForgotModal";

export const MasterLogin = (): JSX.Element => {
    const [showForgot, setShowForgot] = useState(false);
    const [email, setEmail] = useState(""); // ДОБАВЛЕНО
    const [password, setPassword] = useState(""); // ДОБАВЛЕНО
    const [loading, setLoading] = useState(false); // ДОБАВЛЕНО
    const [currentLang, setCurrentLang] = useState("AZ");
    const [isLangOpen, setIsLangOpen] = useState(false);
    const languages = ["AZ", "RU", "EN", "TR"];

    const translations: any = {
        AZ: { welcome: "Yenidən xoş gördük!", desc: "Sifarişləri idarə etmək üçün hesabınıza daxil olun.", remember: "Yadda saxla", forgot: "Şifrəni unutmusunuz?", loginBtn: "Daxil ol", noAccount: "Hesabınız yoxdur?", register: "Qeydiyyatdan keçin" },
        RU: { welcome: "С возвращением!", desc: "Войдите в свой аккаунт для управления заказами.", remember: "Запомнить меня", forgot: "Забыли пароль?", loginBtn: "Войти", noAccount: "Нет аккаунта?", register: "Зарегистрируйтесь" }
    };

    const t = translations[currentLang] || translations["AZ"];

    // ЛОГИКА ОТПРАВКИ (ЭНДПОИНТ)
    const handleLogin = async (e: React.FormEvent) => {
        if (e) e.preventDefault();
        setLoading(true);

        try {
            const response = await fetch("http://localhost:9091/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.trim(), password })
            });

            if (response.ok) {
                const data = await response.json();
                localStorage.setItem("token", data.token);
                localStorage.setItem("refreshToken", data.refreshToken);
                localStorage.setItem("userRole", "ROLE_MASTER"); // Чтобы знать, кто залогинен
                localStorage.setItem("userId", data.id);
                window.location.href = "/master-dashboard";
            } else {
                const err = await response.json();
                alert(err.message || "Email və ya şifrə yanlışdır");
            }
        } catch (error) {
            alert("Serverlə əlaqə kəsildi. 9091 portunu yoxlayın.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white w-full min-h-screen relative overflow-hidden font-['Poppins'] text-[#2D3436]">
            {/* ФОН */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                <img src="/ellipse-decor.svg" className="absolute right-0 top-0 h-full w-auto object-cover opacity-70" alt="" />
                <img src="/bg-side.svg" className="absolute left-0 bottom-0 w-[70%] max-w-[1004px] h-auto opacity-40" alt="" />
            </div>

            {/* ШАПКА */}
            <header className="absolute top-[18px] left-0 right-0 px-[50px] flex justify-between items-start z-50">
                <div className="flex items-center gap-[21px]">
                    <img className="w-[115px] h-[114px]" src="/group-7067.png" alt="Logo" />
                    <h1 className="font-['Lexend'] font-bold text-[25px] mt-16">Alo Usta</h1>
                </div>
                <div className="relative mt-12 mr-[40px]">
                    <button onClick={() => setIsLangOpen(!isLangOpen)} className="font-medium text-[17px] uppercase flex items-center gap-1 bg-white/50 px-3 py-1 rounded">
                        {currentLang} <span className="text-[10px]">{isLangOpen ? "▲" : "▼"}</span>
                    </button>
                    {isLangOpen && (
                        <div className="absolute top-full right-0 mt-1 bg-white border border-[#fed330] rounded shadow-lg min-w-[70px] overflow-hidden">
                            {languages.map(lang => (
                                <div key={lang} onClick={() => { setCurrentLang(lang); setIsLangOpen(false); }} className="px-4 py-2 hover:bg-[#FFE273] cursor-pointer text-center text-[14px]">{lang}</div>
                            ))}
                        </div>
                    )}
                </div>
            </header>

            {/* КОНТЕНТ */}
            <div className="relative z-20 mx-auto w-full max-w-[1440px] h-screen flex items-center px-[50px]">
                <form onSubmit={handleLogin} className="flex flex-col mt-[80px]">
                    <h2 className="text-[45px] font-semibold leading-[63px] mb-2 w-[467px]">{t.welcome}</h2>
                    <p className="text-[22px] opacity-80 mb-[60px] w-[544px]">{t.desc}</p>

                    <div className="space-y-[30px] w-[354px]">
                        <div>
                            <label className="text-[17px] opacity-90 mb-2 block">Email</label>
                            <input
                                type="email"
                                value={email} // ПРИВЯЗКА
                                onChange={(e) => setEmail(e.target.value)} // ПРИВЯЗКА
                                className="w-full h-[58px] border-2 border-[#FED330] rounded-[15px] px-5 outline-none bg-white/50"
                                required
                            />
                        </div>
                        <div>
                            <label className="text-[17px] opacity-90 mb-2 block">Şifrə</label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                value={password} // ПРИВЯЗКА
                                onChange={(e) => setPassword(e.target.value)} // ПРИВЯЗКА
                                className="w-full h-[58px] border-2 border-[#FED330] rounded-[15px] px-5 outline-none bg-white/50"
                                required
                            />
                        </div>
                        <div className="flex justify-between items-center text-[15px]">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" className="w-4 h-4 accent-[#FED330]" /> <span className="opacity-80">{t.remember}</span>
                            </label>
                            <button type="button" onClick={() => setShowForgot(true)} className="opacity-80 hover:underline">{t.forgot}</button>
                        </div>

                        <Button
                            type="submit" // Чтобы работал Enter
                            disabled={loading}
                            className="w-full h-[58px] bg-[#FFE273] border border-[#2D3436] text-[#2D3436] rounded-[15px] font-semibold text-[17px] hover:bg-black hover:text-[#FFE273] transition-all shadow-md"
                        >
                            {loading ? "Giriş..." : t.loginBtn}
                        </Button>

                        <p className="text-[15px] pt-16">
                            {t.noAccount} <a href="/register" className="text-[#3F5CBD] font-medium hover:underline">{t.register}</a>
                        </p>
                    </div>
                </form>

                <div className="absolute right-[-100px] top-[-46px] pointer-events-none hidden xl:block z-10">
                    <img src="/6.png" alt="Master" className="w-[1203px] h-[1180px] object-contain transform scale-x-[-1]" />
                </div>
            </div>

            {showForgot && <MasterForgotModal onClose={() => setShowForgot(false)} />}
        </div>
    );
};