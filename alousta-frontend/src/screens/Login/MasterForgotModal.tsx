import { useState, useEffect } from "react";
import { Card } from "../../components/ui/card";
import { Button } from "../../components/ui/button";

interface Props { onClose: () => void; }

export const MasterForgotModal = ({ onClose }: Props) => {
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState<string[]>(new Array(6).fill(""));
    const [newPassword, setNewPassword] = useState("");
    const [timer, setTimer] = useState(59);

    useEffect(() => {
        if (step === 2 && timer > 0) {
            const interval = setInterval(() => setTimer((t) => t - 1), 1000);
            return () => clearInterval(interval);
        }
    }, [step, timer]);

    const handleSendCode = async () => {
        if (!email) return alert("Email daxil edin!");

        try {
            // Шлем на Гейтвей (9091), путь /auth/ соответствует твоему GatewayConfig
            const response = await fetch("http://localhost:9091/forgot-password", {
                method: "POST",
                mode: "cors", // Явно указываем CORS
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.trim() })
            });

            if (response.ok) {
                setStep(2);
            } else {
                const errData = await response.json().catch(() => ({}));
                alert(errData.message || "İstifadəçi tapılmadı");
            }
        } catch (error) {
            console.error("Ошибка запроса:", error);
            alert("Serverlə əlaqə qurulmadı. Gateway-i yoxlayın.");
        }
    };

    const handleResetPassword = async () => {
        const otpCode = otp.join("");
        if (otpCode.length < 6) return alert("OTP kodu daxil edin!");
        if (!newPassword) return alert("Yeni şifrəni daxil edin!");

        try {
            // Тоже через Гейтвей (9091)
            const response = await fetch("http://localhost:9091/reset-password", {
                method: "POST",
                mode: "cors",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: email.trim(),
                    otpCode: otpCode,
                    newPassword: newPassword
                })
            });

            if (response.ok) {
                alert("Şifrə uğurla yeniləndi!");
                onClose();
            } else {
                alert("OTP kod yanlışdır");
            }
        } catch (error) {
            alert("Xəta baş verdi");
        }
    };

    const handleOtpChange = (value: string, index: number) => {
        const newOtp = [...otp];
        newOtp[index] = value.substring(value.length - 1);
        setOtp(newOtp);
        if (value && index < 5) {
            document.getElementById(`otp-${index + 1}`)?.focus();
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#656258]/40 backdrop-blur-[20px] p-4 font-['Poppins']">
            <Card className="w-full max-w-[647px] min-h-[620px] bg-white border-[2.7px] border-[#FFBA00] rounded-[34px] shadow-2xl relative p-6 md:p-12 flex flex-col items-center justify-center">

                <button onClick={onClose} className="absolute top-8 right-8 text-[#E02323] hover:scale-125 transition-all">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M18 6L6 18M6 6l12 12" /></svg>
                </button>

                {step === 1 ? (
                    <div className="w-full flex flex-col items-center">
                        <h3 className="text-[35px] font-bold text-[#2D3436] mb-4 text-center">Şifrəni bərpa et</h3>
                        <p className="text-[18px] text-center opacity-70 mb-12 max-w-[490px]">Hesabınıza bağlı olan email ünvanını daxil edin.</p>
                        <div className="w-full max-w-[354px] space-y-8">
                            <div className="text-left">
                                <label className="text-[17px] mb-2 block opacity-90">Email</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full h-[58px] border-2 border-[#FED330] rounded-[15px] px-5 outline-none bg-white"
                                    placeholder="example@mail.com"
                                />
                            </div>
                            <Button onClick={handleSendCode} className="h-[55px] px-10 bg-[#FFE273] border border-black rounded-[15px] font-semibold text-[17px] ml-auto block hover:bg-black hover:text-[#FFE273]">
                                Kod göndər
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="w-full flex flex-col items-center">
                        <h3 className="text-[35px] font-bold text-[#2D3436] mb-4 text-center">Kodu təsdiqlə</h3>
                        <p className="text-[18px] opacity-70 mb-8 text-center">Şifrəni yeniləmək üçün kodu və yeni şifrəni daxil edin</p>
                        <div className="w-full max-w-[354px] space-y-6 flex flex-col items-center">
                            <div className="flex gap-2 sm:gap-3">
                                {otp.map((digit, i) => (
                                    <input key={i} id={`otp-${i}`} type="text" value={digit} onChange={(e) => handleOtpChange(e.target.value, i)} className="w-[45px] h-[58px] border-2 border-[#FED330] rounded-[12px] text-center text-2xl font-bold outline-none bg-white" />
                                ))}
                            </div>
                            <div className="w-full text-left">
                                <label className="text-[17px] mb-2 block opacity-90">Yeni Şifrə</label>
                                <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full h-[58px] border-2 border-[#FED330] rounded-[15px] px-5 outline-none bg-white focus:border-[#FFBA00]" placeholder="••••••••" />
                            </div>
                            <div className="text-center">
                                <p className="text-[15px] opacity-70">Kodu almadınız? (00:{timer < 10 ? `0${timer}` : timer})</p>
                                <button className="text-[#3F5CBD] text-[15px] font-medium hover:underline">Yenidən göndər</button>
                            </div>
                            <Button onClick={handleResetPassword} className="w-full h-[55px] bg-[#FFE273] border border-black rounded-[15px] font-semibold text-[17px] hover:bg-black hover:text-[#FFE273]">
                                Təsdiqlə
                            </Button>
                        </div>
                    </div>
                )}
            </Card>
        </div>
    );
};