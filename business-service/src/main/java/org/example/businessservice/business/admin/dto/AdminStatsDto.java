package org.example.businessservice.business.admin.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;

@Data
@Builder
public class AdminStatsDto {
    private long activeOrders;        // IN_PROGRESS
    private long completedOrders;     // COMPLETED
    private long pendingOrders;       // OPEN (Təsdiq gözləyənlər)
    private long cancelledOrders;     // CANCELLED
    private BigDecimal dailyRevenue;  // Günlük dövriyyə
    private BigDecimal dailyCommission; // Komissiya (20%)
    private long totalUsers;          // Всего заказов
}
