import { useState, useRef, useEffect } from "react";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";

export const UserTypeSelection = (): JSX.Element => {
    // --- ЛОГИКА ЯЗЫКОВ ---
    const [currentLang, setCurrentLang] = useState("AZ");
    const [isLangOpen, setIsLangOpen] = useState(false);
    const langRef = useRef<HTMLDivElement>(null);
    const languages = ["AZ", "RU", "EN", "TR"];

    const translations: any = {
        AZ: {
            welcome: "Xoş gəlmisiniz!",
            subTitle: "Davam etmək üçün hesab növünü seçin.",
            customerTitle: "Müştəriyəm",
            customerDesc: "Usta axtarıram və sifariş yaratmaq istəyirəm.",
            masterTitle: "Ustayam",
            masterDesc: "Xidmət göstərmək və yeni işlər tapmaq istəyirəm",
            btnNext: "Davam et"
        },
        RU: {
            welcome: "Добро пожаловать!",
            subTitle: "Выберите тип аккаунта, чтобы продолжить.",
            customerTitle: "Я клиент",
            customerDesc: "Ищу мастера и хочу создать заказ.",
            masterTitle: "Я мастер",
            masterDesc: "Хочу оказывать услуги и находить новую работу",
            btnNext: "Далее"
        },
        TR: {
            welcome: "Hoş geldiniz!",
            subTitle: "Devam etmek için hesap türünü seçin.",
            customerTitle: "Müşteriyim",
            customerDesc: "Usta arıyorum ve sipariş oluşturmak istiyorum.",
            masterTitle: "Ustayım",
            masterDesc: "Hizmet vermek ve yeni işler bulmak istiyorum",
            btnNext: "Devam et"
        },
        EN: {
            welcome: "Welcome!",
            subTitle: "Select an account type to continue.",
            customerTitle: "I'm a Customer",
            customerDesc: "I'm looking for a pro and want to create an order.",
            masterTitle: "I'm a Professional",
            masterDesc: "I want to provide services and find new jobs",
            btnNext: "Continue"
        }
    };

    const t = translations[currentLang];

    // Твой оригинальный массив данных, теперь с переводами
    const userTypeOptions = [
        {
            id: "customer",
            title: t.customerTitle,
            description: t.customerDesc,
            illustration: "/group.png",
            decorativeCircles: [
                { size: "w-[33px] h-[33px]", position: "top-[26px] left-[691px]", rounded: "rounded-[16.5px]" },
                { size: "w-[27px] h-[27px]", position: "top-[199px] left-[289px]", rounded: "rounded-[13.5px]" },
                { size: "w-4 h-4", position: "top-32 left-[683px]", rounded: "rounded-lg" },
                { size: "w-[15px] h-[15px]", position: "top-[35px] left-[258px]", rounded: "rounded-[7.5px]" },
            ],
        },
        {
            id: "professional",
            title: t.masterTitle,
            description: t.masterDesc,
            illustration: "/group-1.png",
            decorativeCircles: [
                { size: "w-[33px] h-[33px]", position: "top-[26px] left-[665px]", rounded: "rounded-[16.5px]" },
                { size: "w-[27px] h-[27px]", position: "top-[226px] left-[289px]", rounded: "rounded-[13.5px]" },
                { size: "w-4 h-4", position: "top-[26px] left-[501px]", rounded: "rounded-lg" },
                { size: "w-[15px] h-[15px]", position: "top-[146px] left-[692px]", rounded: "rounded-[7.5px]" },
            ],
        },
    ];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (langRef.current && !langRef.current.contains(event.target as Node)) {
                setIsLangOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className="bg-white w-full min-w-[1440px] h-[1024px] relative overflow-hidden font-['Poppins']">

            {/* СЛОЙ 0: ТВОЙ ФОНОВЫЙ SVG */}
            {/* СЛОЙ 0: ТВОЙ ФОНОВЫЙ SVG */}
            {/* СЛОЙ 0: ТВОЙ ФОНОВЫЙ SVG */}
            {/* СЛОЙ 0: ФОНОВЫЙ SVG */}
            {/* СЛОЙ 0: ФОНОВЫЙ SVG */}
            {/* СЛОЙ 0: ФОНОВЫЙ SVG */}
            {/* СЛОЙ 0: ТВОЙ ФОНОВЫЙ SVG */}
            {/* СЛОЙ 0: ТВОЙ ФОНОВЫЙ SVG */}
            {/* СЛОЙ 0: ФОНОВЫЙ SVG */}
            <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
                <img
                    alt="Background"
                    src="/clip-path-group.png"
                    className="w-full h-full"
                    style={{
                        // 'fill' заставляет картинку тянуться во все стороны отдельно
                        // Она будет занимать 100% ширины и 100% высоты любого экрана
                        objectFit: 'fill',

                        // Убираем все ограничения Tailwind
                        maxWidth: 'none',
                        maxHeight: 'none'
                    }}
                />
            </div>

            <div className="relative z-10 w-full h-full">

                <header className="absolute top-[18px] left-[50px] flex items-center gap-[21px]">
                    <img className="w-[115px] h-[114px]" alt="Alo Usta Logo" src="/group-7067.png" />
                    <h1 className="font-['Lexend'] font-bold text-[#2d3436] text-[25px]">
                        Alo Usta
                    </h1>
                </header>

                {/* ТВОЙ БЛОК AZ (ТЕПЕРЬ С ВЫБОРОМ) */}
                <div className="absolute top-[68px] right-[90px] z-50" ref={langRef}>
                    <button
                        onClick={() => setIsLangOpen(!isLangOpen)}
                        className="font-medium text-[#2d3436] text-[17px] uppercase hover:opacity-70 transition-all flex items-center gap-1 bg-white/50 px-2 py-1 rounded"
                    >
                        {currentLang} <span className="text-[10px]">{isLangOpen ? "▲" : "▼"}</span>
                    </button>

                    {isLangOpen && (
                        <div className="absolute top-full right-0 mt-1 bg-white border border-[#fed330] rounded shadow-lg overflow-hidden min-w-[60px]">
                            {languages.map(lang => (
                                <div
                                    key={lang}
                                    onClick={() => { setCurrentLang(lang); setIsLangOpen(false); }}
                                    className="px-3 py-2 hover:bg-[#FFE273] cursor-pointer text-center text-[14px] font-medium"
                                >
                                    {lang}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <main className="absolute top-[123px] left-1/2 -translate-x-1/2 flex flex-col items-center w-full">
                    <h2 className="font-bold text-[#2d3436] text-[45px] leading-[41.9px] text-center mb-[27px]">
                        {t.welcome}
                    </h2>

                    <p className="font-normal text-[#2d3436] text-[22px] leading-[30.7px] opacity-80 text-center mb-[56px] max-w-[450px]">
                        {t.subTitle}
                    </p>

                    <div className="flex flex-col gap-[40px]">
                        {userTypeOptions.map((option) => (
                            <Card
                                key={option.id}
                                overflow-hidden
                                className="w-[773px] h-[279px] bg-white border-2 border-[#fed330] shadow-[0px_2px_7.3px_#00000040] rounded-[15px] relative transition-transform hover:scale-[1.01] duration-300 overflow-visible"
                            >
                                <CardContent className="p-0 h-full relative">
                                    <img
                                        h-full
                                        className="absolute h-[94.09%] top-[3.23%] left-[1px] w-[222px] object-contain"
                                        alt={`${option.title} illustration`}
                                        src={option.illustration}
                                    />

                                    <div className="absolute top-[70px] left-[305px]">
                                        <h3 className="font-semibold text-[#2d3436] text-3xl mb-[14px]">
                                            {option.title}
                                        </h3>
                                        <p className="font-normal text-[#5d6365] text-lg max-w-[326px] leading-snug">
                                            {option.description}
                                        </p>
                                    </div>

                                    <Button
                                        onClick={() => {
                                            const role = option.id === "professional" ? "MASTER" : "CUSTOMER";
                                            localStorage.setItem("selectedRole", role);
                                            window.location.href = "/register";
                                        }}
                                        className="absolute top-[200px] right-[38px] w-[155px] h-[55px] bg-[#ffe273] hover:bg-black hover:text-[#fed330] border text-black rounded-[15px] shadow-[0px_4px_7.5px_#00000040] font-semibold text-[17px] transition-all"
                                    >
                                        {t.btnNext}
                                    </Button>

                                    {option.decorativeCircles.map((circle, circleIndex) => (
                                        <div
                                            key={`circle-${circleIndex}`}
                                            className={`absolute ${circle.size} ${circle.position} ${circle.rounded} bg-[#fed330] shadow-[0px_0px_14px_#bcadad40] opacity-50 pointer-events-none`}
                                        />
                                    ))}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </main>

                {/* ТВОИ ИЛЛЮСТРАЦИИ */}
                <img className="absolute w-[10.05%] top-[28.44%] left-[33.89%] z-0 pointer-events-none opacity-90" alt="Deco" src="/illustration.png" />
                <img className="absolute w-[9.91%] top-[59.27%] left-[34.13%] z-0 pointer-events-none opacity-90" alt="Deco" src="/illustration-1.png" />

                <footer className="absolute bottom-[48px] left-1/2 -translate-x-1/2 flex items-center gap-2 whitespace-nowrap">
                </footer>
            </div>
        </div>
    );
};