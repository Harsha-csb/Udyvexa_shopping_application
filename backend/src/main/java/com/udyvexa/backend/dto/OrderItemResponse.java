package com.udyvexa.backend.dto;

import java.math.BigDecimal;

public record OrderItemResponse(
    Long productId,
    String productName,
    String productImage,
    String productCategory,
    Integer quantity,
    BigDecimal unitPrice,
    BigDecimal subtotal
) {
}
