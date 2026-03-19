import React, { useState } from 'react';
import { LayoutDashboard, ClipboardList, Users, AlertTriangle, Wallet, LogOut, Search, Bell } from 'lucide-react';
import DashboardView from './DashboardView';
import OrdersView from './OrdersView';
import UsersView from './UsersView';
import ProblemsView from './ProblemsView';
import FinanceView from './FinanceView';
import OrderDetailsModal from './OrderDetailsModal';

// --- ОТСЮДА СТРОКУ УБРАЛИ (тут был твой косяк) ---
const AdminPanel = () => {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [adminName, setAdminName] = useState(localStorage.getItem('adminName') || 'Admin');

    // --- ВОТ СЮДА ВСТАВИЛИ (внутрь функции) ---
    const [selectedOrder, setSelectedOrder] = useState<string | null>(null);

    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard': return <DashboardView />;
            case 'users': return <UsersView />;
            case 'orders':
                return <OrdersView onOpenModal={(id: string) => setSelectedOrder(id)} />;
            case 'problems': return <ProblemsView />;
            case 'finance': return <FinanceView />;
            default: return <DashboardView />;
        }
    };

    return (
        <div className="flex min-h-screen bg-white font-['Poppins']">
            <aside className="w-[20%] max-w-[360px] min-w-[280px] bg-[#2D3436] text-white flex flex-col p-8 fixed h-full transition-all">
                <div className="flex items-center gap-4 mb-12">
                    {/* Вставляем лого вместо желтого круга */}
                    <img src="/group-7067.png" alt="Alo Usta Logo" className="w-14 h-14 object-contain" />
                    <h1 className="text-2xl font-bold truncate">Alo Usta</h1>
                </div>

                <nav className="flex-1 space-y-4 overflow-y-auto">
                    <NavItem icon={<LayoutDashboard />} label="İdarə Paneli" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
                    <NavItem icon={<ClipboardList />} label="Sifarişlərin İdarə Edilməsi" active={activeTab === 'orders'} onClick={() => setActiveTab('orders')} />
                    <NavItem icon={<Users />} label="İstifadəçi İdarəetməsi" active={activeTab === 'users'} onClick={() => setActiveTab('users')} />
                    <NavItem icon={<AlertTriangle />} label="Problemli Sifarişlər" active={activeTab === 'problems'} onClick={() => setActiveTab('problems')} />
                    <NavItem icon={<Wallet />} label="Maliyyə" active={activeTab === 'finance'} onClick={() => setActiveTab('finance')} />
                </nav>

                <button className="bg-[#F02F2F] hover:bg-red-700 text-white py-3 px-6 rounded-[15px] flex items-center justify-center gap-2 mt-auto border border-white transition-colors flex-shrink-0">
                    <LogOut size={20} />
                    <span className="font-bold">Çıxış</span>
                </button>
            </aside>

            <main className="flex-1 ml-[20%] xl:ml-[360px] lg:ml-[300px] md:ml-[280px] p-6 lg:p-12 relative bg-no-repeat bg-cover bg-center"
                  style={{ backgroundImage: "url('/image.svg')" }}>
                <header className="flex flex-wrap gap-4 justify-between items-center mb-12 w-full">
                    <div className="relative w-full max-w-[492px]">
                        <input
                            type="text"
                            placeholder="Axtarış"
                            className="w-full border-2 border-[#AEB1B2] rounded-[15px] py-3 px-6 pl-12 focus:outline-none focus:border-[#FED330] transition-all"
                        />
                        <Search className="absolute left-4 top-3.5 text-[#2D3436] opacity-50" size={20} />
                    </div>

                    <div className="flex items-center gap-6 ml-auto">
                        <span className="font-medium cursor-pointer hover:text-[#FED330]">AZ</span>
                        <div className="relative cursor-pointer">
                            <Bell className="text-[#2D3436]" />
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-600 rounded-full border-2 border-white" />
                        </div>
                        <div className="flex items-center gap-3 border-l pl-6">
                            <div className="text-right leading-tight hidden sm:block">
                                <p className="text-xs text-[#2D3436] opacity-60">Salam,</p>
                                <p className="font-bold text-sm text-[#2D3436]">{adminName}</p>
                            </div>
                            <label className="w-12 h-12 rounded-full border-2 border-[#FFD94D] overflow-hidden cursor-pointer relative group">
                                <input
                                    type="file"
                                    className="hidden"
                                    accept="image/*"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                            const reader = new FileReader();
                                            reader.onload = (r) => {
                                                const imgElement = document.getElementById('admin-avatar') as HTMLImageElement;
                                                if (imgElement && r.target) imgElement.src = r.target.result as string;
                                            };
                                            reader.readAsDataURL(file);
                                        }
                                    }}
                                />
                                <img
                                    id="admin-avatar"
                                    src="/avatar.jpg"
                                    className="w-full h-full object-cover"
                                    alt="Admin"
                                />
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <span className="text-[10px] text-white font-bold">Edit</span>
                                </div>
                            </label>
                        </div>
                    </div>
                </header>

                <div className="w-full max-w-[1600px] mx-auto">
                    {renderContent()}
                </div>
            </main>

            {/* Модалка */}
            {selectedOrder && (
                <OrderDetailsModal
                    id={selectedOrder}
                    onClose={() => setSelectedOrder(null)}
                />
            )}
        </div>
    );
};

const NavItem = ({ icon, label, active, onClick }: any) => (
    <div
        onClick={onClick}
        className={`flex items-center gap-4 p-4 rounded-lg cursor-pointer transition-all ${
            active ? 'bg-[#D9D9D9]/10 text-white' : 'text-white/70 hover:bg-white/5 hover:text-white'
        }`}
    >
        {React.cloneElement(icon, { size: 20, className: active ? 'text-[#FED330]' : '' })}
        <span className={`text-[16px] lg:text-[16.5px] ${active ? 'font-semibold text-white' : 'font-medium'} truncate`}>
            {label}
        </span>
    </div>
);

export default AdminPanel;