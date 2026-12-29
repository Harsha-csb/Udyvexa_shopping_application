package com.udyvexa.backend.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record RecentOrderResponse(
    String orderNumber,
    String customerName,
    String customerEmail,
    Instant orderDate,
    BigDecimal totalAmount,
    String orderStatus,
    String paymentStatus,
    Long itemCount
) {
}
