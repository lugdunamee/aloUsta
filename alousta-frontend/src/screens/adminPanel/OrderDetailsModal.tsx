// src/screens/adminPanel/OrderDetailsModal.tsx
import  { useEffect, useState } from "react";
import { X } from "lucide-react";
import { getRequestDetail, AdminRequestDetail } from "./adminApi";

interface Props {
    id: string;
    onClose: () => void;
}

const statusSteps = ["OPEN", "OFFERED", "IN_PROGRESS", "COMPLETED"];

export default function OrderDetailsModal({ id, onClose }: Props) {
    const [detail, setDetail] = useState<AdminRequestDetail | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getRequestDetail(Number(id))
            .then(setDetail)
            .finally(() => setLoading(false));
    }, [id]);

    return (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl relative p-8">
                <button onClick={onClose} className="absolute top-4 right-4 text-red-500 hover:text-red-700">
                    <X size={24} />
                </button>

                {loading ? (
                    <p className="text-center py-10 text-gray-400">Yüklənir...</p>
                ) : !detail ? (
                    <p className="text-center py-10 text-red-400">Məlumat tapılmadı</p>
                ) : (
                    <>
                        <h2 className="text-2xl font-bold mb-6">Sifariş Detalları — #{detail.id}</h2>

                        <div className="grid grid-cols-2 gap-6 border-b pb-6 mb-6">
                            {/* Left */}
                            <div>
                                <p className="font-bold mb-2">Sifariş</p>
                                <Row label="Başlıq"   value={detail.title} />
                                <Row label="Ünvan"    value={detail.address} />
                                <Row label="Tarix"    value={detail.preferredDate} />
                                <Row label="Saat"     value={detail.preferredTime} />
                                <Row label="Status"   value={detail.status} />
                                <Row label="Müştəri ID" value={String(detail.userId)} />
                            </div>

                            {/* Right — first accepted offer */}
                            {detail.offers?.length > 0 && (() => {
                                const offer = detail.offers.find(o => o.isAccepted) ?? detail.offers[0];
                                return (
                                    <div>
                                        <p className="font-bold mb-2">Usta</p>
                                        <Row label="Usta ID"  value={String(offer.masterId)} />
                                        <Row label="Qiymət"   value={offer.price ? offer.price + " AZN" : "—"} />
                                        <Row label="Tarix"    value={offer.proposedDate} />
                                        <Row label="Saat"     value={offer.proposedTime} />
                                        <Row label="Şərh"     value={offer.comment} />
                                    </div>
                                );
                            })()}
                        </div>

                        {/* Timeline */}
                        <div>
                            <p className="font-bold mb-3">Tarixçə</p>
                            <div className="flex flex-col gap-2">
                                {statusSteps.map((s, i) => {
                                    const currentIdx = statusSteps.indexOf(detail.status);
                                    const done = i <= currentIdx;
                                    const colors = ["bg-green-500","bg-yellow-400","bg-blue-500","bg-green-600"];
                                    const labels = ["Sifariş yaradıldı","Usta qəbul etdi","Usta yoldadır (İcrada)","Tamamlandı"];
                                    return (
                                        <div key={s} className="flex items-center gap-3">
                                            <div className={`w-3 h-3 rounded-full flex-shrink-0 ${done ? colors[i] : "bg-gray-200"}`} />
                                            <span className={`text-sm ${done ? "font-medium text-[#2D3436]" : "text-gray-400"}`}>
                                                {labels[i]}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 mt-8">
                            <button onClick={onClose} className="flex-1 py-3 rounded-xl bg-[#D9D9D9] text-[#2D3436] font-bold hover:bg-gray-300 transition-all">
                                Bağla
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

function Row({ label, value }: { label: string; value?: string | null }) {
    return (
        <div className="flex gap-2 mb-1 text-sm">
            <span className="text-gray-400 w-24 flex-shrink-0">{label}:</span>
            <span className="font-medium text-[#2D3436]">{value || "—"}</span>
        </div>
    );
}
