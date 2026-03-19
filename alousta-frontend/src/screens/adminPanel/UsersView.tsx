// src/screens/adminPanel/UsersView.tsx
import React, { useEffect, useState } from "react";
import { ShieldCheck, Trash2 } from "lucide-react";
import {
    getMasters, getCustomers, blockUser, unblockUser, deleteUser,  makeAdmin,AdminUser,

} from "./adminApi";

type Tab = "masters" | "customers";

const roleStatusColor = (verified: boolean) =>
    verified ? "bg-[#27AE60] text-white" : "bg-[#EB5757] text-white";

export default function UsersView() {
    const [tab, setTab] = useState<Tab>("masters");
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [loading, setLoading] = useState(true);

    const load = (t: Tab) => {
        setLoading(true);
        (t === "masters" ? getMasters() : getCustomers())
            .then(setUsers)
            .finally(() => setLoading(false));
    };

    useEffect(() => { load(tab); }, [tab]);
    const handleMakeAdmin = async (u: AdminUser) => {
        if (!confirm(`${u.firstName} ${u.lastName} adlı istifadəçini ADMIN etmək istəyirsiniz?`)) return;
        try {
            await makeAdmin(u.id);
            alert("Uğurla admin təyin edildi!");
            load(tab); // Обновляем список, чтобы увидеть изменения
        } catch (error) {
            alert("Xəta baş verdi");
        }
    };
    const handleBlock = async (u: AdminUser) => {
        if (u.isVerified) await blockUser(u.id);
        else await unblockUser(u.id);
        load(tab);
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Bu istifadəçini silmək istəyirsiniz?")) return;
        await deleteUser(id);
        load(tab);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-[#2D3436]">İstifadəçi İdarəetməsi</h1>

            {/* Tabs */}
            <div className="flex gap-3">
                <TabBtn active={tab === "customers"} onClick={() => setTab("customers")}>Müştərilər</TabBtn>
                <TabBtn active={tab === "masters"}   onClick={() => setTab("masters")}>Ustalar</TabBtn>
            </div>

            <div className="border border-[#F0F0F0] rounded-2xl p-6">
                {loading ? (
                    <p className="text-center py-10 text-gray-400">Yüklənir...</p>
                ) : (
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-[#2D3436]/60 border-b">
                                <th className="pb-3">#</th>
                                <th className="pb-3">{tab === "masters" ? "Usta" : "Müştəri"}</th>
                                <th className="pb-3">Email</th>
                                {tab === "masters" && <th className="pb-3">Sahə</th>}
                                <th className="pb-3">Balans</th>
                                <th className="pb-3">Status</th>
                                <th className="pb-3">Əməliyyat</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((u, i) => (
                                <tr key={u.id} className="border-b last:border-0">
                                    <td className="py-3 text-gray-400">{i + 1}</td>
                                    <td className="py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-[#FED330] flex items-center justify-center font-bold text-[#2D3436] text-sm flex-shrink-0">
                                                {(u.firstName?.[0] ?? u.username?.[0] ?? "?").toUpperCase()}
                                            </div>
                                            <span className="font-medium">{u.firstName} {u.lastName}</span>
                                        </div>
                                    </td>
                                    <td className="py-3 text-gray-500">{u.email}</td>
                                    {tab === "masters" && (
                                        <td className="py-3 text-gray-500">{u.category ?? "—"}</td>
                                    )}
                                    <td className="py-3 text-gray-500">—</td>
                                    <td className="py-3">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${roleStatusColor(u.isVerified)}`}>
                                            {u.isVerified ? "Aktiv" : "Bloklanıb"}
                                        </span>
                                    </td>
                                    <td className="py-3">
                                        <div className="flex items-center gap-3">
                                            {u.role !== 'ROLE_ADMIN' && (
                                                <button
                                                    onClick={() => handleMakeAdmin(u)}
                                                    className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-full transition-all"
                                                    title="Admin et"
                                                >
                                                    <ShieldCheck size={18} />
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleBlock(u)}
                                                className={`text-xs font-semibold px-3 py-1 rounded-full border transition-all ${
                                                    u.isVerified
                                                        ? "border-red-300 text-red-500 hover:bg-red-50"
                                                        : "border-green-300 text-green-600 hover:bg-green-50"
                                                }`}
                                            >
                                                {u.isVerified ? "Blokla" : "Aktiv et"}
                                            </button>
                                            <button
                                                onClick={() => handleDelete(u.id)}
                                                className="text-red-400 hover:text-red-600"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {users.length === 0 && (
                                <tr><td colSpan={7} className="py-8 text-center text-gray-400">İstifadəçi yoxdur</td></tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

function TabBtn({ children, active, onClick }: { children: React.ReactNode; active: boolean; onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className={`px-6 py-2 rounded-full font-semibold text-sm transition-all ${
                active ? "bg-[#FED330] text-[#2D3436]" : "bg-[#D9D9D9] text-[#2D3436]/70 hover:bg-[#c5c5c5]"
            }`}
        >
            {children}
        </button>
    );
}
