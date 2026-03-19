import React ,{ useState, useRef, useCallback, useEffect } from "react";
import { Button } from "../../components/ui/button";
import { Trash2, Heart, Wallet, Bell } from "lucide-react";
import api from "../../../axiosConfig.ts";

const CreateOrderPage = () => {
    // --- ДАННЫЕ УСЛУГ ---
    const serviceOptions = [
        "Kombi ustası",
        "Paltaryuyan ustası",
        "Soyuducu ustası",
        "Televizor ustası",
        "Elektrik",
        "Santexnik"
    ];

    // --- СОСТОЯНИЯ ---
    const today = new Date().toISOString().split('T')[0];

    const [serviceType, setServiceType] = useState("");
    const [address, setAddress] = useState("");
    const [date, setDate] = useState(today);
    const [timeRange, setTimeRange] = useState("");
    const [description, setDescription] = useState("");
    const [noteForMaster, setNoteForMaster] = useState("");
    const [images, setImages] = useState<File[]>([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);

    // --- Добавленные состояния и ref для аватарки ---
    const [profileImage, setProfileImage] = useState<string>(() => {
        if (typeof window !== "undefined" && window.localStorage) {
            return localStorage.getItem("userAvatar") || "/avatar.png";
        }
        return "/avatar.png";
    });

    const fileInputRef = useRef<HTMLInputElement>(null);
    const avatarInputRef = useRef<HTMLInputElement>(null); // Ref для скрытого input аватарки

    useEffect(() => {
        if (!localStorage.getItem("token")) {
            window.location.href = "/customer-login";
        }
    }, []);

    // --- ОБРАБОТЧИКИ ---

    // Обработчик загрузки фото заказа
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files);
            setImages((prev) => [...prev, ...newFiles].slice(0, 5));
        }
    };

    // --- Добавленный обработчик изменения аватарки ---
    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();

            reader.onloadend = () => {
                const base64String = reader.result as string;
                setProfileImage(base64String); // Обновляем отображение

                if (typeof window !== "undefined" && window.localStorage) {
                    localStorage.setItem("userAvatar", base64String); // Сохраняем
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const removeImage = useCallback((index: number) => {
        setImages((prev) => {
            const newImages = [...prev];
            const urlToRevoke = URL.createObjectURL(newImages[index]);
            URL.revokeObjectURL(urlToRevoke);

            newImages.splice(index, 1);
            return newImages;
        });
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        // TypeScript ругался, потому что ты создал этот объект, но не использовал его
        const formData = new FormData();

        // Названия ключей (первый параметр) должны строго совпадать с RequestCreateDto.java!
        formData.append("title", serviceType);
        formData.append("description", description);
        formData.append("address", address);
        formData.append("preferredDate", date);
        formData.append("preferredTime", timeRange);

        images.forEach((file) => {
            formData.append("images", file); // Должно совпадать с List<MultipartFile> images в Java
        });

        try {
            const response = await api.post("/api/v1/requests/create", formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            console.log("Uğurlu:", response.data);
            setShowModal(true);

            // Очистка формы
            setImages([]);
            setDescription("");
            setDate(today);
            setServiceType("");
            setAddress("");
            setTimeRange("");
            setNoteForMaster("");
        } catch (error: any) {
            console.error("Göndərmə xətası:", error);
            alert(error.response?.data?.message || "Xəta baş verdi");
        } finally {
            setLoading(false);
        }
    };

    // --- НАСТРОЙКИ ВЫСОТЫ ---
    const FOOTER_HEIGHT = 200;

    return (
        <div className="min-h-screen flex flex-col font-sans overflow-x-hidden relative bg-white">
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

            <div className="relative z-10 flex flex-col flex-grow">
                {/* Header */}
                <header className="bg-transparent w-full">
                    <div className="w-full px-6 py-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <img src="/group-7067.png" alt="Alo Usta Logo" className="h-10 w-auto" />
                            <span className="text-3xl font-bold text-black">Alo Usta</span>
                        </div>
                        <nav className="flex gap-6 text-black text-lg">
                            <span className="cursor-pointer">Ana səhifə</span>
                            <span className="font-semibold border-b-2 border-[#FED330] cursor-pointer">Yeni Sifariş Yarat</span>
                            <span
                                className="border-b-2 border-[#FED330] font-bold cursor-pointer"
                                onClick={() => window.location.href = "/customer-orders"}
                            >
    Sifarişlərim
</span>
                        </nav>
                        <div className="flex items-center gap-4">
                            <span className="text-lg font-medium cursor-pointer text-black">AZ ⌵</span>
                            <div className="flex items-center gap-3">
                                {[Heart, Wallet, Bell].map((Icon, i) => (
                                    <div key={i} className="p-2.5 rounded-full bg-[#FED330] text-black">
                                        <Icon size={24} className="cursor-pointer" />
                                    </div>
                                ))}
                            </div>

                            {/* --- ИСПРАВЛЕННАЯ АВАТАРКА --- */}
                            <div className="relative cursor-pointer" onClick={() => avatarInputRef.current?.click()}>
                                <img
                                    src={profileImage} // Используем стейт
                                    alt="Profile"
                                    className="w-12 h-12 rounded-full bg-gray-200 object-cover border-2 border-[#FED330]"
                                />
                                <input
                                    type="file"
                                    ref={avatarInputRef} // Привязываем ref
                                    onChange={handleAvatarChange} // Добавляем обработчик
                                    accept="image/jpeg,image/png"
                                    className="hidden"
                                />
                                <div className="absolute -bottom-1 -right-1 bg-white p-0.5 rounded-full border border-gray-300">
                                    <div className="bg-[#FED330] rounded-full w-4 h-4 flex items-center justify-center text-white text-xs">+</div>
                                </div>
                            </div>
                            {/* --------------------------- */}
                        </div>
                    </div>
                </header>

                {/* Main Content */}
                <main className="flex-grow py-10 bg-transparent">
                    <div className="max-w-[1200px] mx-auto bg-transparent backdrop-blur-none rounded-[32px] p-8 md:p-12">
                        <div className="mb-10 text-black">
                            <h2 className="text-6xl font-bold">Yeni Sifariş Yarat</h2>
                            <p className="text-2xl opacity-70 mt-2">Sifariş üçün məlumatları doldurun</p>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {/* Поле выбора услуги */}
                                <div>
                                    <label className="block text-lg font-medium text-[#2D3436] mb-2">Xidmət sahəsini seçin</label>
                                    <select
                                        value={serviceType}
                                        onChange={(e) => setServiceType(e.target.value)}
                                        className="w-full px-4 py-4 rounded-xl bg-white/80 border border-[#FED330] text-[#2D3436] text-lg"
                                        required
                                    >
                                        <option value="">Seç</option>
                                        {serviceOptions.map(service => (
                                            <option key={service} value={service}>{service}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Остальные поля */}
                                {[
                                    { label: "Ünvan", type: "text", placeholder: "məs: N.Nərimanov küç. 45", state: address, setState: setAddress },
                                    { label: "Gəliş tarixi", type: "date", placeholder: "", state: date, setState: setDate },
                                    { label: "Problemin təsviri", type: "text", placeholder: "Problemi qısa izah edin", state: description, setState: setDescription },
                                    { label: "Usta uchun əlavə qeyd", type: "text", placeholder: "Məsələn: Bravo marketin yanı", state: noteForMaster, setState: setNoteForMaster },
                                    { label: "Uyğun saat aralığı", type: "select", placeholder: "Saat seçin", state: timeRange, setState: setTimeRange },
                                ].map((field, i) => (
                                    <div key={i}>
                                        <label className="block text-lg font-medium text-[#2D3436] mb-2">{field.label}</label>
                                        {field.type === "select" ? (
                                            <select
                                                value={field.state}
                                                onChange={(e) => field.setState(e.target.value)}
                                                className="w-full px-4 py-4 rounded-xl bg-white/80 border border-[#FED330] text-[#2D3436] text-lg"
                                            >
                                                <option value="">{field.placeholder}</option>
                                                <option value="09:00-20:00">Gün ərzində (09:00 - 20:00)</option>
                                                <option value="09:00-12:00">09:00 - 12:00</option>
                                                <option value="12:00-15:00">12:00 - 15:00</option>
                                                <option value="15:00-18:00">15:00 - 18:00</option>
                                                <option value="15:00-18:00">18:00 - 20:00</option>
                                                <option value="15:00-18:00">18:00 - 20:00</option>
                                            </select>
                                        ) : (
                                            <input
                                                type={field.type}
                                                value={field.state}
                                                onChange={(e) => field.setState(e.target.value)}
                                                className="w-full px-4 py-4 rounded-xl bg-white/80 border border-[#FED330] text-[#2D3436] text-lg"
                                                placeholder={field.placeholder}
                                                min={field.label === "Gəliş tarixi" ? today : undefined}
                                            />
                                        )}
                                    </div>
                                ))}
                            </div>

                            {/* Зона загрузки фото заказа */}
                            <div className="border-2 border-dashed border-[#FED330] rounded-3xl p-6 text-center bg-transparent">
                                <input type="file" multiple accept="image/jpeg,image/png" onChange={handleFileChange} className="hidden" ref={fileInputRef} />
                                {images.length === 0 ? (
                                    <div className="cursor-pointer py-10" onClick={() => fileInputRef.current?.click()}>
                                        <div className="w-24 h-24 bg-[#FED330] rounded-full flex items-center justify-center mx-auto mb-4">
                                            <span className="text-6xl text-white">+</span>
                                        </div>
                                        <p className="text-xl text-[#2D3436]">Şəkli bura sürükləyin və ya seçmək üçün klikləyin</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-5 gap-4">
                                        {images.map((file, index) => (
                                            <div key={index} className="relative group">
                                                <img src={URL.createObjectURL(file)} alt="Preview" className="w-full h-40 object-cover rounded-lg" />
                                                <button type="button" onClick={() => removeImage(index)} className="absolute top-1 right-1 bg-white p-1 rounded-full text-red-500 shadow">
                                                    <Trash2 size={20} />
                                                </button>
                                            </div>
                                        ))}
                                        {images.length < 5 && (
                                            <div className="border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                                                <span className="text-5xl text-gray-400">+</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                                <p className="text-base text-gray-500 mt-4">Maksimum 5 şəkil (JPG, PNG, JPEG). Hər biri maks. 10MB.</p>
                            </div>

                            <div className="flex justify-center">
                                <Button
                                    type="submit"
                                    disabled={loading}
                                    className="bg-[#FED330] hover:bg-[#e6be2c] text-black font-semibold px-16 py-8 text-2xl rounded-2xl w-full md:w-auto border border-[#FED330]"
                                >
                                    {loading ? "Göndərilir..." : "Sifarişi Göndər"}
                                </Button>
                            </div>
                        </form>
                    </div>
                </main>

                {/* Footer */}
                <footer className="bg-[#2D3436] text-white py-12 mt-auto" style={{ height: `${FOOTER_HEIGHT}px` }}>
                    <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-3 gap-8">
                        <div>
                            <div className="text-3xl font-bold text-[#FED330] mb-4">Alo Usta</div>
                            <p className="text-base opacity-70">Münasib qiymət və keyfiyyətli işlə evinizə rahatlıq bəxş edirik.</p>
                        </div>
                        <div>
                            <h4 className="font-semibold text-lg mb-4">Faydalı Linklər</h4>
                            <ul className="text-base space-y-2 opacity-70">
                                <li>Ana səhifə</li>
                                <li>Yeni Sifariş Yarat</li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold text-lg mb-4">Əlaqə</h4>
                            <p className="text-base opacity-70">info@alousta.az</p>
                        </div>
                    </div>
                </footer>
            </div>
            {/* --- МОДАЛЬНОЕ ОКНО --- */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                        onClick={() => setShowModal(false)}
                    />
                    <div className="relative bg-white rounded-[40px] shadow-2xl p-10 w-full max-w-[647px] text-center border-4 border-[#FED330]">
                        <button
                            onClick={() => setShowModal(false)}
                            className="absolute top-6 right-6 text-gray-400 hover:text-black"
                        >
                            ✕
                        </button>
                        <div className="flex justify-center mb-6">
                            <div className="w-24 h-24 rounded-full border-4 border-gray-300 flex items-center justify-center">
                                <svg className="w-12 h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                        </div>
                        <h3 className="text-4xl font-bold text-[#2D3436] mb-4">Təbriklər!</h3>
                        <p className="text-xl text-[#2D3436] opacity-80 mb-8">
                            Sorğunuz uğurla yaradıldı. Teziklə ustalardan təklif alacaqsınız
                        </p>
                        <button
                            onClick={() => {
                                setShowModal(false);
                                window.location.href = "/customer-orders";
                            }}
                            className="bg-[#FED330] hover:bg-[#e6be2c] text-black font-semibold px-10 py-4 text-lg rounded-full w-full sm:w-auto"
                        >
                            Sifarişlərimə get
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CreateOrderPage;