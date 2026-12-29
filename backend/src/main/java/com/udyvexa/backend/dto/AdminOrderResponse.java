package com.udyvexa.backend.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record AdminOrderResponse(
    Long id,
    String orderNumber,
    String customerName,
    String customerEmail,
    Instant orderDate,
    BigDecimal totalAmount,
    String orderStatus,
    String paymentStatus,
    Long itemCount,
    List<AdminOrderItemResponse> items
) {
}
