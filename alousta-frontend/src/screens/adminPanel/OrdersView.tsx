// src/screens/adminPanel/OrdersView.tsx
import  { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { getRequests, cancelRequest, AdminRequest } from "./adminApi";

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

interface Props {
    onOpenModal: (id: string) => void;
}

export default function OrdersView({ onOpenModal }: Props) {
    const [requests, setRequests] = useState<AdminRequest[]>([]);
    const [loading, setLoading]   = useState(true);
    const [page, setPage]         = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    const load = (p: number) => {
        setLoading(true);
        getRequests(p, 20)
            .then(data => {
                setRequests(data.content);
                setTotalPages(data.totalPages);
            })
            .finally(() => setLoading(false));
    };

    useEffect(() => { load(page); }, [page]);

    const handleCancel = async (id: number) => {
        if (!confirm("Bu sifarişi ləğv etmək istəyirsiniz?")) return;
        await cancelRequest(id);
        load(page);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-[#2D3436]">Sifarişlərin İdarə Edilməsi</h1>

            <div className="border border-[#F0F0F0] rounded-2xl p-6">
                {loading ? (
                    <p className="text-center py-10 text-gray-400">Yüklənir...</p>
                ) : (
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-[#2D3436]/60 border-b">
                                <th className="pb-3 w-8">#</th>
                                <th className="pb-3">ID</th>
                                <th className="pb-3">Başlıq</th>
                                <th className="pb-3">Ünvan</th>
                                <th className="pb-3">Tarix</th>
                                <th className="pb-3">Status</th>
                                <th className="pb-3">Əməliyyat</th>
                            </tr>
                        </thead>
                        <tbody>
                            {requests.map((r, i) => (
                                <tr key={r.id} className="border-b last:border-0">
                                    <td className="py-3 text-gray-400">{page * 20 + i + 1}</td>
                                    <td className="py-3 text-gray-500">#{r.id}</td>
                                    <td className="py-3 font-medium">{r.title || "—"}</td>
                                    <td className="py-3 text-gray-500 max-w-[200px] truncate">{r.address || "—"}</td>
                                    <td className="py-3 text-gray-500">{r.preferredDate || "—"}</td>
                                    <td className="py-3">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor[r.status] ?? "bg-gray-100"}`}>
                                            {statusLabel[r.status] ?? r.status}
                                        </span>
                                    </td>
                                    <td className="py-3">
                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={() => onOpenModal(String(r.id))}
                                                className="text-[#2D3436] underline text-sm hover:text-[#FED330]"
                                            >
                                                Bax
                                            </button>
                                            <button
                                                onClick={() => handleCancel(r.id)}
                                                className="text-red-400 hover:text-red-600"
                                                title="Ləğv et"
                                                disabled={r.status === "CANCELLED"}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {requests.length === 0 && (
                                <tr><td colSpan={7} className="py-8 text-center text-gray-400">Sifariş yoxdur</td></tr>
                            )}
                        </tbody>
                    </table>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex gap-2 justify-center mt-4">
                        {Array.from({ length: totalPages }, (_, i) => (
                            <button
                                key={i}
                                onClick={() => setPage(i)}
                                className={`w-8 h-8 rounded-full text-sm font-semibold ${i === page ? "bg-[#FED330]" : "bg-gray-100 hover:bg-gray-200"}`}
                            >
                                {i + 1}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
