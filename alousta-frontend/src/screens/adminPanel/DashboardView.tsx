// src/screens/adminPanel/DashboardView.tsx
import  { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import { getStats, getRequests, AdminStats, AdminRequest } from "./adminApi";

const statusColor: Record<string, string> = {
    IN_PROGRESS: "bg-[#56CCF2] text-white",
    COMPLETED:   "bg-[#27AE60] text-white",
    OPEN:        "bg-[#F2994A] text-white",
    CANCELLED:   "bg-[#EB5757] text-white",
    OFFERED:     "bg-[#FED330] text-black",
};

const statusLabel: Record<string, string> = {
    IN_PROGRESS: "İcrada",
    COMPLETED:   "Tamamlandı",
    OPEN:        "Gözləmədə",
    CANCELLED:   "Ləğv edildi",
    OFFERED:     "Təklif var",
};

export default function DashboardView() {
    const [stats, setStats] = useState<AdminStats | null>(null);
    const [recentRequests, setRecentRequests] = useState<AdminRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        Promise.all([getStats(), getRequests(0, 5)])
            .then(([s, r]) => {
                setStats(s);
                setRecentRequests(r.content);
            })
            .catch(() => setError("Məlumatları yükləmək alınmadı"))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Yüklənir...</div>;
    if (error)   return <div className="text-red-500 p-4">{error}</div>;

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-[#2D3436]">İdarə Paneli</h1>

            {/* ── Stats cards ── */}
            <div className="grid grid-cols-2 gap-6">
                <StatCard label="Aktiv Sifarişlər"   value={stats?.activeOrders ?? 0}    yellow />
                <StatCard label="Sonlanan Sifarişlər" value={stats?.completedOrders ?? 0} />
                <StatCard label="Təsdiq Gözləyənlər" value={stats?.pendingOrders ?? 0} />
                <StatCard
                    label="Günlük Dövriyyə"
                    value={`${stats?.dailyRevenue ?? 0} AZN`}
                    sub={`Komissiya: ${stats?.dailyCommission ?? 0} AZN`}
                    yellow
                />
            </div>

            {/* ── Recent orders table ── */}
            <div className="border border-[#F0F0F0] rounded-2xl p-6">
                <h2 className="text-xl font-bold mb-4">Son Sifarişlər</h2>
                <table className="w-full text-sm">
                    <thead>
                        <tr className="text-left text-[#2D3436]/60 border-b">
                            <th className="pb-3">ID</th>
                            <th className="pb-3">Başlıq</th>
                            <th className="pb-3">Ünvan</th>
                            <th className="pb-3">Tarix</th>
                            <th className="pb-3">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {recentRequests.map((r) => (
                            <tr key={r.id} className="border-b last:border-0">
                                <td className="py-3 text-gray-500">#{r.id}</td>
                                <td className="py-3 font-medium">{r.title || "—"}</td>
                                <td className="py-3 text-gray-500">{r.address || "—"}</td>
                                <td className="py-3 text-gray-500">{r.preferredDate || "—"}</td>
                                <td className="py-3">
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor[r.status] ?? "bg-gray-100 text-gray-600"}`}>
                                        {statusLabel[r.status] ?? r.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                        {recentRequests.length === 0 && (
                            <tr><td colSpan={5} className="py-6 text-center text-gray-400">Sifariş yoxdur</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* ── Urgent problems placeholder ── */}
            {(stats?.cancelledOrders ?? 0) > 0 && (
                <div className="border-l-4 border-[#EB5757] bg-white rounded-xl p-4 flex items-start gap-3 shadow-sm">
                    <AlertCircle className="text-[#EB5757] mt-0.5" size={20} />
                    <div>
                        <p className="font-bold text-[#EB5757]">Təcili Problemlər</p>
                        <p className="text-sm text-gray-500">{stats?.cancelledOrders} ləğv edilmiş sifariş var</p>
                    </div>
                </div>
            )}
        </div>
    );
}

function StatCard({ label, value, sub, yellow }: {
    label: string; value: string | number; sub?: string; yellow?: boolean;
}) {
    return (
        <div className={`rounded-2xl p-6 border ${yellow ? "bg-[#FED330] border-[#FED330]" : "bg-white border-[#F0F0F0]"}`}>
            <p className="font-semibold text-lg mb-3">{label}</p>
            <p className="text-4xl font-bold">{value}</p>
            {sub && <p className="text-sm mt-1 opacity-70">{sub}</p>}
        </div>
    );
}
