package com.udyvexa.backend.dto;

public record OrdersSummaryResponse(
    Long pendingOrders,
    Long confirmedOrders,
    Long processingOrders,
    Long shippedOrders,
    Long deliveredOrders,
    Long cancelledOrders
) {
}
