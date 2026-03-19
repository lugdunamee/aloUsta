// src/screens/adminPanel/FinanceView.tsx
import React, { useEffect, useState } from "react";
import { getPayments, getStats, AdminPayment, AdminStats } from "./adminApi";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";

const statusColor: Record<string, string> = {
    SUCCESS: "bg-[#27AE60] text-white",
    FAILED:  "bg-[#EB5757] text-white",
    PENDING: "bg-[#F2994A] text-white",
};

export default function FinanceView() {
    const [stats, setStats]       = useState<AdminStats | null>(null);
    const [payments, setPayments] = useState<AdminPayment[]>([]);
    const [loading, setLoading]   = useState(true);

    useEffect(() => {
        Promise.all([getStats(), getPayments()])
            .then(([s, p]) => { setStats(s); setPayments(p); })
            .finally(() => setLoading(false));
    }, []);

    // Build weekly chart data from payments
    const chartData = buildWeeklyData(payments);

    if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Yüklənir...</div>;

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-[#2D3436]">Maliyyə Hesabatları</h1>

            {/* ── Stats cards ── */}
            <div className="grid grid-cols-2 gap-6">
                <FinCard label="Ümumi Qazanc (20%)" value={`${stats?.dailyCommission ?? 0} AZN`} green />
                <FinCard label="Ümumi Dövriyyə"      value={`${stats?.dailyRevenue ?? 0} AZN`} />
                <FinCard label="Ödənilməmiş Məbləğ"  value={calcPending(payments) + " AZN"} />
                <FinCard label="Tamamlanmış Ödənişlər" value={calcSuccess(payments) + " AZN"} />
            </div>

            {/* ── Chart + Withdrawal placeholder ── */}
            <div className="grid grid-cols-2 gap-6">
                {/* Chart */}
                <div className="border border-[#F0F0F0] rounded-2xl p-6">
                    <h2 className="font-bold mb-4">Həftəlik Komissiya Gəliri</h2>
                    <ResponsiveContainer width="100%" height={200}>
                        <AreaChart data={chartData} {...({} as any)}>
                            <defs>
                                <linearGradient id="greenGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%"  stopColor="#27AE60" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#27AE60" stopOpacity={0.0} />
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="day" tick={{ fontSize: 11 }} {...({} as any)} />
                            <YAxis tick={{ fontSize: 11 }} {...({} as any)} />
                            <Tooltip
                                formatter={(v: number) => [`${v} AZN`, "Komissiya"]}
                                {...({} as any)}
                            />
                            <Area
                                type="monotone"
                                dataKey="amount"
                                stroke="#27AE60"
                                fill="url(#greenGrad)"
                                strokeWidth={2}
                                {...({} as any)}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Withdrawal requests placeholder */}
                <div className="border border-[#F0F0F0] rounded-2xl p-6 flex flex-col gap-4">
                    <h2 className="font-bold">Yeni Çıxarış Sorğuları</h2>
                    <p className="text-gray-400 text-sm">Hazırda aktiv sorğu yoxdur</p>
                </div>
            </div>

            {/* ── Payments table ── */}
            <div className="border border-[#F0F0F0] rounded-2xl p-6">
                <h2 className="font-bold mb-4">Ödəniş Tarixçəsi</h2>
                <table className="w-full text-sm">
                    <thead>
                    <tr className="text-left text-[#2D3436]/60 border-b">
                        <th className="pb-3">#</th>
                        <th className="pb-3">Sifariş ID</th>
                        <th className="pb-3">Müştəri ID</th>
                        <th className="pb-3">Usta ID</th>
                        <th className="pb-3">Komissiya (20%)</th>
                        <th className="pb-3">Məbləğ</th>
                        <th className="pb-3">Tarix</th>
                        <th className="pb-3">Status</th>
                    </tr>
                    </thead>
                    <tbody>
                    {payments.map((p, i) => (
                        <tr key={p.id} className="border-b last:border-0">
                            <td className="py-3 text-gray-400">{i + 1}</td>
                            <td className="py-3 text-gray-500">#{p.requestId}</td>
                            <td className="py-3">{p.customerId}</td>
                            <td className="py-3">{p.masterId}</td>
                            <td className="py-3 text-[#27AE60] font-semibold">
                                {((p.amount ?? 0) * 0.2).toFixed(2)} AZN
                            </td>
                            <td className="py-3 font-medium">{p.amount} AZN</td>
                            <td className="py-3 text-gray-500">
                                {p.createdAt ? new Date(p.createdAt).toLocaleDateString("az-AZ") : "—"}
                            </td>
                            <td className="py-3">
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor[p.status] ?? "bg-gray-100"}`}>
                                        {p.status === "SUCCESS" ? "Uğurlu" : p.status === "FAILED" ? "Uğursuz" : p.status}
                                    </span>
                            </td>
                        </tr>
                    ))}
                    {payments.length === 0 && (
                        <tr><td colSpan={8} className="py-8 text-center text-gray-400">Ödəniş yoxdur</td></tr>
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

// ─── helpers ─────────────────────────────────────────────────────────────────
function FinCard({ label, value, green }: { label: string; value: string; green?: boolean }) {
    return (
        <div className="border border-[#F0F0F0] rounded-2xl p-6 bg-white">
            <p className="font-semibold text-lg mb-3">{label}</p>
            <p className={`text-4xl font-bold ${green ? "text-[#27AE60]" : "text-[#2D3436]"}`}>{value}</p>
        </div>
    );
}

function calcSuccess(payments: AdminPayment[]) {
    return payments
        .filter(p => p.status === "SUCCESS")
        .reduce((s, p) => s + (p.amount ?? 0), 0)
        .toFixed(2);
}

function calcPending(payments: AdminPayment[]) {
    return payments
        .filter(p => p.status !== "SUCCESS")
        .reduce((s, p) => s + (p.amount ?? 0), 0)
        .toFixed(2);
}

function buildWeeklyData(payments: AdminPayment[]) {
    const days = ["B.e", "Ç.a", "Ç", "C.a", "C", "Ş", "B"];
    const totals = new Array(7).fill(0);
    payments.forEach(p => {
        if (p.status === "SUCCESS" && p.createdAt) {
            const d = new Date(p.createdAt).getDay(); // 0=Sun
            const idx = d === 0 ? 6 : d - 1;
            totals[idx] += (p.amount ?? 0) * 0.2;
        }
    });
    return days.map((day, i) => ({ day, amount: +totals[i].toFixed(2) }));
}
