import React, { useState, useEffect, useRef } from "react";
import { Button } from "../../components/ui/button";

export const Verify2Otp = () => {
    // 1. ОПРЕДЕЛЯЕМ РОЛЬ ДЛЯ ВИЗУАЛА
    const role = localStorage.getItem("selectedRole") || "CUSTOMER";
    const isMaster = role === "MASTER";

    const [otp, setOtp] = useState<string[]>(new Array(6).fill(""));
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [isSuccess, setIsSuccess] = useState(false);
    const [timer, setTimer] = useState(59);
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    const params = new URLSearchParams(window.location.search);
    const email = params.get("email");

    if (!email) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-white">
                <div className="p-8 border-2 border-[#FED330] rounded-[20px] text-center">
                    <h2 className="text-xl font-bold text-red-500 mb-2">Xəta!</h2>
                    <p className="text-[#2D3436]">Email məlumatı tapılmadı.</p>
                    <button
                        onClick={() => window.history.back()}
                        className="mt-4 text-[#1A0F91] underline"
                    >
                        Geri qayıt
                    </button>
                </div>
            </div>
        );
    }

    useEffect(() => {
        const interval = setInterval(() => {
            setTimer((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const handleChange = (element: HTMLInputElement, index: number) => {
        if (isNaN(Number(element.value))) return;
        const newOtp = [...otp];
        newOtp[index] = element.value;
        setOtp(newOtp);
        if (element.value !== "" && index < 5) inputRefs.current[index + 1]?.focus();
    };

    const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
        if (e.key === "Backspace" && otp[index] === "" && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleResend = async () => {
        if (timer > 0 || loading) return;
        setLoading(true);
        setError("");
        try {
            const savedData = localStorage.getItem("pendingData");
            const res = await fetch(`http://localhost:9091/auth/request-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: savedData || JSON.stringify({ email })
            });
            if (!res.ok) {
                // Вместо того чтобы кидать ошибку, сразу записываем её
                setError("Yenidən göndərmək alınmadı");
            } else {
                // Если всё ок, выполняем успешные действия
                setTimer(59);
                setOtp(new Array(6).fill(""));
                inputRefs.current[0]?.focus();
            }
        } catch (err: any) {
            setError("Şəbəkə xətası baş verdi");
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            const res = await fetch(`http://localhost:9091/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otpCode: otp.join("") })
            });
            const data = await res.json();
            if (!res.ok) {
                // Вместо throw просто записываем текст ошибки в стейт
                setError(data.message || "OTP yanlışdır!");
            } else {
                // Этот код выполнится, только если всё хорошо
                localStorage.setItem("token", data.token);
                setIsSuccess(true);
            }
        } catch (err: any) {
            // Сюда попадем только если реально упал интернет или сервер сдох
            setError("Bağlantı xətası");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white w-full min-h-screen relative overflow-hidden font-['Poppins'] text-[#2D3436]">

            {/* СЛОЙ 0: НИЖНИЙ ФОН (Rectangle 326) */}
            <div className={`absolute inset-0 z-0 transition-colors duration-500 
                ${isMaster ? "bg-[#FED330] opacity-40" : "bg-white"}`}>
            </div>

            {/* СЛОЙ 10: ПЕРСОНАЖ (Позиционирование из твоих данных) */}
            <img
                src={isMaster ? "/master-image.png" : "/customer-image.png"}
                className={`absolute z-10 object-contain transition-all duration-500
                    ${isMaster
                    ? "h-[120%] right-[180px] bottom-[-40%]"
                    : "h-[884px] w-[918px] left-[814px] top-[140px]"
                }`}
                alt="Persona"
            />

            {/* СЛОЙ 20: ОВЕРЛЕЙ (Rectangle 327 + Glassmorphism) */}
            <div className="absolute inset-0 z-20 bg-[#656258]/50 backdrop-blur-[10px]"
                 style={{ boxShadow: 'inset 82.13px -82.13px 82.13px rgba(193, 160, 36, 0.1), inset -82.13px 82.13px 82.13px rgba(255, 255, 255, 0.1)' }}>
            </div>

            {/* СЛОЙ 30: КАРТОЧКА (Group 7093) */}
            <div className="relative z-30 w-full h-screen flex items-center justify-center">
                <div className={`bg-white border-[2.7px] border-[#FFBA00] rounded-[34px] shadow-2xl transition-all duration-500 flex flex-col items-center overflow-hidden
                    ${isSuccess ? 'w-[647px] h-[620px] justify-center' : 'w-[616px] p-12'}`}
                >
                    {!isSuccess ? (
                        <>
                            {/* Кнопка закрытия (Close_Circle) */}
                            <button onClick={() => window.history.back()} className="absolute top-6 right-6 text-[#E02323] hover:scale-110 transition-transform">
                                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                            </button>

                            <h2 className="text-[35px] font-bold mb-4 text-[#2D3436]">Emaili təsdiqlə</h2>
                            <p className="text-center text-[#2D3436] opacity-70 mb-10 px-6 leading-relaxed">
                                <b>{email}</b> ünvanına 6 rəqəmli təsdiq kodu göndərildi.
                            </p>

                            {error && <p className="text-red-500 font-bold mb-4 bg-red-50 p-2 rounded-lg text-center w-full">{error}</p>}

                            <form onSubmit={handleVerify} className="w-full flex flex-col items-center">
                                <div className="flex gap-3 mb-10">
                                    {otp.map((data, index) => (
                                        <input
                                            key={index} type="text" maxLength={1} ref={(el) => (inputRefs.current[index] = el)}
                                            value={data} onChange={(e) => handleChange(e.target, index)} onKeyDown={(e) => handleKeyDown(e, index)}
                                            className="w-[65px] h-[68px] border-2 border-[#FED330] rounded-[11px] text-center text-[32px] font-medium outline-none focus:border-black transition-all bg-white"
                                        />
                                    ))}
                                </div>

                                <div className="flex items-center gap-2 mb-12 text-[17px]">
                                    <span className="opacity-80">Kodu almadınız?</span>
                                    <button type="button" onClick={handleResend} disabled={timer > 0 || loading}
                                            className="text-[#1A0F91] font-medium underline hover:opacity-100 opacity-80 cursor-pointer">
                                        Yenidən göndər
                                    </button>
                                    <span className="opacity-80">(00:{timer < 10 ? `0${timer}` : timer})</span>
                                </div>

                                <Button type="submit" disabled={loading} className="w-[180px] h-[55px] bg-[#FFE273] border border-[#2D3436] rounded-[15px] font-semibold text-[17px] text-[#2D3436] hover:bg-black hover:text-[#FFE273] shadow-md transition-all">
                                    {loading ? "..." : "Təsdiqlə"}
                                </Button>
                            </form>
                        </>
                    ) : (
                        /* ЭКРАН УСПЕХА */
                        <div className="text-center relative w-full h-full flex flex-col items-center justify-center p-10">
                            <div className="mb-8 scale-125">
                                <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="#27AE60" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M8 12l3 3 5-5"/></svg>
                            </div>
                            <h2 className="text-[35px] font-bold text-[#2D3436] mb-6">Xoş gəldiniz!</h2>
                            <p className="text-[18px] text-[#2D3436] opacity-70 mb-12 max-w-[450px]">
                                Qeydiyyatınız uğurla başa çatdı. İndi yeni sifarişləri qəbul etməyə başlaya bilərsiniz.
                            </p>
                            <Button onClick={() => window.location.href = isMaster ? "/master-dashboard" : "/customer-dashboard"}
                                    className="w-[153px] h-[55px] bg-[#FFE273] border border-[#2D3436] rounded-[15px] font-semibold text-[17px] text-[#2D3436] hover:bg-black hover:text-[#FFE273] shadow-lg">
                                İşə başla
                            </Button>

                            {/* Фоновый градиент внизу (Vector 0.45 opacity) */}
                            <div className="absolute bottom-0 left-0 w-full h-[140px] pointer-events-none overflow-hidden opacity-45">
                                <svg width="100%" height="100%" viewBox="0 0 647 140" fill="none" preserveAspectRatio="none">
                                    <path d="M0 140C150 60 450 180 647 100V140H0Z" fill="url(#grad)"/>
                                    <defs><linearGradient id="grad" x1="0" y1="0" x2="647" y2="0"><stop stopColor="#FED330"/><stop offset="1" stopColor="#FED330" stopOpacity="0.5"/></linearGradient></defs>
                                </svg>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};