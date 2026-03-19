// src/screens/adminPanel/adminApi.ts
// Все запросы идут через API Gateway :9091


const BASE = "http://localhost:9091";

// ─── helpers ─────────────────────────────────────────────────────────────────
async function get<T>(url: string): Promise<T> {
    const token = localStorage.getItem("adminToken");
    const res = await fetch(BASE + url, {
        headers: { Authorization: token ? `Bearer ${token}` : "" },
    });
    if (!res.ok) throw new Error(`GET ${url} failed: ${res.status}`);
    return res.json();
}
// Вставь это ВНУТРЬ adminApi.ts, чтобы функция была СВОЯ
async function patch<T>(url: string, body?: object): Promise<T> {
    const token = localStorage.getItem("adminToken");
    const res = await fetch(BASE + url, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            Authorization: token ? `Bearer ${token}` : "",
        },
        body: body ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) throw new Error(`PATCH ${url} failed: ${res.status}`);

    // Проверяем, что вернул сервер: текст или JSON
    const contentType = res.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
        return res.json();
    }
    return (await res.text()) as unknown as T;
}
async function put<T>(url: string, body?: object): Promise<T> {
    const token = localStorage.getItem("adminToken");
    const res = await fetch(BASE + url, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: token ? `Bearer ${token}` : "",
        },
        body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(`PUT ${url} failed: ${res.status}`);
    return res.json();
}

async function del(url: string): Promise<void> {
    const token = localStorage.getItem("adminToken");
    const res = await fetch(BASE + url, {
        method: "DELETE",
        headers: { Authorization: token ? `Bearer ${token}` : "" },
    });
    if (!res.ok) throw new Error(`DELETE ${url} failed: ${res.status}`);
}

// ─── types ────────────────────────────────────────────────────────────────────
export interface AdminStats {
    activeOrders: number;
    completedOrders: number;
    pendingOrders: number;
    cancelledOrders: number;
    dailyRevenue: number;
    dailyCommission: number;
    totalUsers: number;
}

export interface AdminRequest {
    id: number;
    title: string;
    description: string;
    address: string;
    status: string;
    userId: number;
    offerCount: number;
    preferredDate: string;
    preferredTime: string;
}

export interface AdminRequestDetail extends AdminRequest {
    imageUrls: string[];
    offers: AdminOffer[];
}

export interface AdminOffer {
    id: number;
    masterId: number;
    requestId: number;
    price: string;
    comment: string;
    proposedDate: string;
    proposedTime: string;
    isAccepted: boolean;
}

export interface AdminPayment {
    id: number;
    requestId: number;
    offerId: number;
    customerId: number;
    masterId: number;
    amount: number;
    status: string;
    createdAt: string;
}

export interface AdminUser {
    id: number;
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    phoneNumber: string;
    role: string;
    isVerified: boolean;
    category: string | null;
    serviceArea: string | null;
    address: string | null;
}

export interface PageResponse<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
}

// ─── API calls ────────────────────────────────────────────────────────────────

// Dashboard
export const getStats = () => get<AdminStats>("/admin/stats");

// Requests (orders)
export const getRequests = (page = 0, size = 20) =>
    get<PageResponse<AdminRequest>>(`/admin/requests?page=${page}&size=${size}&sort=id,desc`);

export const getRequestDetail = (id: number) =>
    get<AdminRequestDetail>(`/admin/requests/${id}`);

export const cancelRequest = (id: number) =>
    put<string>(`/admin/requests/${id}/cancel`);
export const makeAdmin = (id: number) => patch<string>(`/api/v1/users/admin/${id}/make-admin`);
// Payments (finance)
export const getPayments = () => get<AdminPayment[]>("/admin/payments");

// Offers
export const getOffers = () => get<AdminOffer[]>("/admin/offers");

// Users (auth-service)
export const getAllUsers = () => get<AdminUser[]>("/api/v1/users/admin/all");
export const getMasters  = () => get<AdminUser[]>("/api/v1/users/admin/masters");
export const getCustomers = () => get<AdminUser[]>("/api/v1/users/admin/customers");

export const blockUser   = (id: number) => put<string>(`/api/v1/users/admin/${id}/block`);
export const unblockUser = (id: number) => put<string>(`/api/v1/users/admin/${id}/unblock`);
export const deleteUser  = (id: number) => del(`/api/v1/users/admin/${id}`);
