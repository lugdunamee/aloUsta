// src/screens/adminPanel/ProblemsView.tsx
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { getRequests, cancelRequest, AdminRequest } from "./adminApi";

// "Problematic" = CANCELLED requests
export default function ProblemsView() {
    const [problems, setProblems] = useState<AdminRequest[]>([]);
    const [loading, setLoading] = useState(true);

    const handleDelete = async (id: number) => {
        if (window.confirm("Bu sifarişi ləğv etmək istədiyinizə əminsiniz?")) {
            try {
                await cancelRequest(id);
                // Обновляем список после удаления
                setProblems(prev => prev.filter(p => p.id !== id));
                alert("Sifariş ləğv edildi");
            } catch (error) {
                console.error("Xəta baş verdi:", error);
                alert("Xəta: Sifarişi ləğv etmək mümkün olmadı");
            }
        }
    };

    const load = () => {
        setLoading(true);
        // Fetch all and filter CANCELLED + OFFERED (without accepted offer = problem)
        getRequests(0, 100)
            .then(data => {
                const filtered = data.content.filter(r =>
                    r.status === "CANCELLED" || r.status === "OFFERED"
                );
                setProblems(filtered);
            })
            .finally(() => setLoading(false));
    };

    useEffect(() => { load(); }, []);

    const problemType = (status: string) => {
        if (status === "CANCELLED") return "Ləğv edilib";
        if (status === "OFFERED")   return "Gəlmədi";
        return status;
    };

    const statusColor: Record<string, string> = {
        CANCELLED: "bg-[#EB5757] text-white",
        OFFERED:   "bg-[#F2994A] text-white",
    };

    const statusLabel: Record<string, string> = {
        CANCELLED: "Həll olunmayıb",
        OFFERED:   "Araşdırılır",
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-[#2D3436]">Problemli Sifarişlər</h1>

            <div className="border border-[#F0F0F0] rounded-2xl p-6">
                {loading ? (
                    <p className="text-center py-10 text-gray-400">Yüklənir...</p>
                ) : (
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-[#2D3436]/60 border-b">
                                <th className="pb-3">#</th>
                                <th className="pb-3">ID</th>
                                <th className="pb-3">Müştəri ID</th>
                                <th className="pb-3">Problemin Növü</th>
                                <th className="pb-3">Tarix</th>
                                <th className="pb-3">Status</th>
                                <th className="pb-3">Əməliyyat</th>
                            </tr>
                        </thead>
                        <tbody>
                            {problems.map((r, i) => (
                                <tr key={r.id} className="border-b last:border-0">
                                    <td className="py-3 text-gray-400">{i + 1}</td>
                                    <td className="py-3 text-gray-500">#{r.id}</td>
                                    <td className="py-3">{r.userId}</td>
                                    <td className="py-3 text-[#2D3436]">{problemType(r.status)}</td>
                                    <td className="py-3 text-gray-500">{r.preferredDate || "—"}</td>
                                    <td className="py-3">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor[r.status] ?? "bg-gray-100"}`}>
                                            {statusLabel[r.status] ?? r.status}
                                        </span>
                                    </td>
                                    <td className="py-3">
                                        <div className="flex items-center gap-3">
                                            <span className="text-[#2D3436] underline text-sm cursor-pointer hover:text-[#FED330]" >
                                                Bax
                                            </span>
                                            <Trash2 size={16} className="text-red-400 hover:text-red-600 cursor-pointer" onClick={() => handleDelete(r.id)}/>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {problems.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="py-8 text-center text-gray-400">
                                        Problemli sifariş yoxdur 🎉
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
