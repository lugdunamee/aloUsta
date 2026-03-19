import { Button } from "../../components/ui/button";

export const Register = () => {
    return (
        <div className="bg-white w-[1440px] h-[1024px] relative overflow-hidden font-['Poppins'] text-[#2D3436]">

            {/* Vector 10: Желтый фон справа с тенью */}
            <div
                className="absolute w-[1164.5px] h-[1102.5px] left-[465px] top-[-39px] bg-[#FED94C] shadow-[4px_17px_19px_rgba(0,0,0,0.25)] z-0"
                style={{ borderRadius: '450px 0 0 450px' }} // Примерный радиус изгиба
            />

            {/* Adobe Express - file (1) 1: Фото мастера */}
            <img
                src="/master-image.png"
                className="absolute width-[651px] h-[1098px] left-[833px] top-[190px] z-10 object-contain"
                alt="Master"
            />

            {/* ЛОГОТИП (Group 7067 + Alo Usta) */}
            <header className="absolute top-[18px] left-[50px] flex items-center">
                <div className="relative w-[114.64px] h-[114px]">
                    <div className="absolute w-[109.08px] h-[108.97px] bg-[#FED330] rounded-full" />
                    {/* ... тут остальные элементы лого из твоих Ellipse ... */}
                    <img src="/group-7067.png" className="relative z-10" alt="Logo" />
                </div>
                <h1 className="ml-[20px] font-['Lexend'] font-bold text-[25px]">Alo Usta</h1>
            </header>

            {/* AZ (Язык) */}
            <div className="absolute top-[68px] left-[1350px] text-[17px]">AZ ⌵</div>

            {/* ЗАГОЛОВКИ */}
            <h2 className="absolute top-[176px] left-[50px] font-semibold text-[45px] leading-[63px]">
                Usta Qeydiyyatı
            </h2>
            <p className="absolute top-[248px] left-[49px] w-[797px] text-[22px] leading-[33px] opacity-80">
                Peşəkar xidmət təminatçıları şəbəkəmizə qoşulmaq üçün aşağıdakı xanaları doldurun.
            </p>

            {/* ФОРМА (Используем твои Rectangle координаты) */}
            <form>
                {/* Ad və Soyad */}
                <label className="absolute top-[354px] left-[50px] text-[17px] opacity-90">Ad və Soyad</label>
                <input className="absolute top-[384px] left-[50px] w-[354px] h-[58px] border-2 border-[#FED330] rounded-[15px] px-4 outline-none" placeholder="Ad və Soyad" />

                {/* Doğum tarixi */}
                <label className="absolute top-[354px] left-[439px] text-[17px] opacity-90">Doğum tarixi</label>
                <input className="absolute top-[384px] left-[437px] w-[354px] h-[58px] border-2 border-[#FED330] rounded-[15px] px-4 outline-none" placeholder="GG.AA.İİİİ" />

                {/* Email */}
                <label className="absolute top-[454px] left-[49px] text-[17px] opacity-90">Email</label>
                <input className="absolute top-[484px] left-[50px] w-[354px] h-[58px] border-2 border-[#FED330] rounded-[15px] px-4 outline-none" placeholder="Email" />

                {/* Mobil Nömrə (Rectangle 306 + 307) */}
                <label className="absolute top-[454px] left-[439px] text-[17px] opacity-90">Mobil Nömrə</label>
                <div className="absolute top-[484px] left-[437px] flex gap-[12px]">
                    <select className="w-[77px] h-[58px] border-2 border-[#FED330] rounded-[15px] bg-white px-2">
                        <option>050</option>
                        <option>051</option>
                        <option>070</option>
                    </select>
                    <input className="w-[265px] h-[58px] border-2 border-[#FED330] rounded-[15px] px-4 outline-none" placeholder="000 00 00" />
                </div>

                {/* Xidmət Kateqoriyası */}
                <label className="absolute top-[554px] left-[49px] text-[17px] opacity-90">Xidmət Kateqoriyası</label>
                <select className="absolute top-[584px] left-[50px] w-[354px] h-[58px] border-2 border-[#FED330] rounded-[15px] bg-white px-4 text-[#2D3436] opacity-80">
                    <option>Seç</option>
                </select>

                {/* Xidmət ərazisi */}
                <label className="absolute top-[554px] left-[439px] text-[17px] opacity-90">Xidmət ərazisi</label>
                <select className="absolute top-[584px] left-[437px] w-[354px] h-[58px] border-2 border-[#FED330] rounded-[15px] bg-white px-4 text-[#2D3436] opacity-80">
                    <option>Seç</option>
                </select>

                {/* Şifrə */}
                <label className="absolute top-[654px] left-[49px] text-[17px] opacity-90">Şifrə</label>
                <input type="password" className="absolute top-[684px] left-[50px] w-[354px] h-[58px] border-2 border-[#FED330] rounded-[15px] px-4 outline-none" placeholder="Min. 8 simvol..." />

                {/* Шыфрәнын тәкрары */}
                <label className="absolute top-[654px] left-[439px] text-[17px] opacity-90">Şifrənin təkrarı</label>
                <input type="password" className="absolute top-[684px] left-[437px] w-[354px] h-[58px] border-2 border-[#FED330] rounded-[15px] px-4 outline-none" placeholder="••••••••" />

                {/* Checkbox (Group 6843) */}
                <div className="absolute top-[776px] left-[50px] flex items-center gap-3">
                    <input type="checkbox" className="w-[17.55px] h-[17px] border-[#575D5E] rounded-[2px]" />
                    <span className="text-[15px] opacity-80">İstifadəçi şərtləri və məxfilik qaydaları ilə razıyam</span>
                </div>

                {/* КНОПКИ (Group 7070 и 7071) */}
                <Button className="absolute top-[843px] left-[50px] w-[354px] h-[58px] bg-[#FFE273] border border-[#2D3436] rounded-[15px] text-[17px] font-semibold">
                    Qeydiyyatı tamamla
                </Button>

                <Button variant="ghost" className="absolute top-[843px] left-[437px] w-[354px] h-[58px] border-2 border-[#FED330] rounded-[15px] text-[17px] font-semibold bg-transparent">
                    Qeydiyyatım var
                </Button>
            </form>

            {/* Декоративные круги (Ellipse 242, 243, 249) */}
            <div className="absolute w-[33px] h-[33px] left-[1249px] top-[199px] bg-white/10 rounded-full shadow-lg" />
            <div className="absolute w-[27px] h-[27px] left-[1370px] top-[385px] bg-white/10 rounded-full shadow-lg" />
        </div>
    );
};