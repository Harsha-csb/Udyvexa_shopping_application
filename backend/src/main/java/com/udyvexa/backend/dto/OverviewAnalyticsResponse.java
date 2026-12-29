package com.udyvexa.backend.dto;

import java.math.BigDecimal;

public record OverviewAnalyticsResponse(
    BigDecimal totalRevenue,
    BigDecimal grossSales,
    BigDecimal refunds,
    BigDecimal netRevenue,
    Long totalOrders,
    Long totalCustomers,
    Long totalProducts,
    BigDecimal averageOrderValue,
    Long pendingOrders,
    Long deliveredOrders,
    Long cancelledOrders,
    Long totalUnitsSold
) {
}
