package com.udyvexa.backend.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import com.udyvexa.backend.entity.OrderStatus;
import com.udyvexa.backend.entity.PaymentStatus;

public record OrderResponse(
    Long id,
    String orderNumber,
    BigDecimal totalAmount,
    BigDecimal shippingFee,
    OrderStatus orderStatus,
    PaymentStatus paymentStatus,
    String paymentMethod,
    String shippingAddress,
    Instant createdAt,
    Instant updatedAt,
    List<OrderItemResponse> items
) {
}
