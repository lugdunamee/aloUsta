import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { UserTypeSelection } from "./screens/UserTypeSelection";
import { Register } from "./screens/Register/Register";
import { Verify2Otp } from "./screens/Register/Verify2Otp.tsx"; // Импортируй новую страницу
import {MasterLogin} from "./screens/Login/MasterLogin.tsx";
import LandingPage from "./screens/Login/LandingPage/LandingPage.tsx";
import {CustomerLogin} from "./screens/Login/CustomerLogin.tsx";
import  CustomerDashboard  from "./screens/Dashboard/CustomerDashboard.tsx";
import MasterDashboard from "./screens/Dashboard/MasterDashboard.tsx";
import Orders from "./screens/offers/Orders.tsx";
import OffersPage from "./screens/offers/OffersPage.tsx";
import MasterOrdersPage from "./screens/order/MasterOrdersPage.tsx";
const rootElement = document.getElementById("app") as HTMLElement;
const currentPath = window.location.pathname;
const isOffersPath = currentPath.startsWith("/offers/");
const isOrderDetailsPath = currentPath.startsWith("/order-details/");
import OrderDetailPage from "./screens/order/OrderDetailPage.tsx";
import AdminPanel from "./screens/adminPanel/AdminPanel.tsx";
createRoot(rootElement).render(
    <StrictMode>
        {currentPath === "/register" ? (
            <Register />
        ) : currentPath === "/verify-otp" ? (
            <Verify2Otp />
        ) : currentPath === "/master-login" ? ( // Путь для входа мастера
            <MasterLogin />
        ) : currentPath === "/customer-login" ? ( // Путь для входа клиента
            <CustomerLogin />
        ) : currentPath === "/login" ? ( // Оставляем на всякий случай или редирект
            <MasterLogin />
        ) : currentPath === "/login/landingPage" ? ( // Оставляем на всякий случай или редирект
            <LandingPage />
        ) : currentPath === "/customer-dashboard" ? ( // 2. ДОБАВЬ ЭТО УСЛОВИЕ
            <CustomerDashboard />
        ) : currentPath === "/customer-orders" ? ( // 2. ДОБАВЬ ЭТО УСЛОВИЕ
            <Orders />
        ) : currentPath === "/offers-page" ? ( // 2. ДОБАВЬ ЭТО УСЛОВИЕ
            <OffersPage />
        ) : currentPath === "/admin" ? ( // ВОТ ЭТО ДОБАВИЛИ ДЛЯ АДМИНКИ
            <AdminPanel />
        ) : isOffersPath ? ( // 3. ДОБАВИЛ ЭТО УСЛОВИЕ
            <OffersPage />
        ) : currentPath === "/master-orders" ? ( //

            <MasterOrdersPage />
        ) : isOrderDetailsPath ? (
            <OrderDetailPage />
            // -----------------------------------------------

        ) : currentPath === "/master-dashboard" ? ( // 2. ДОБАВЬ ЭТО УСЛОВИЕ
            <MasterDashboard />
        )
            : (
            <UserTypeSelection />
        )}
    </StrictMode>,
);
