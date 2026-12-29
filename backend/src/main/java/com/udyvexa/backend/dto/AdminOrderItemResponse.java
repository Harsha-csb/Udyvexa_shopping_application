package com.udyvexa.backend.dto;

import java.math.BigDecimal;

public record AdminOrderItemResponse(
    String productName,
    String productCategory,
    String productImage,
    Integer quantity,
    BigDecimal unitPrice,
    BigDecimal subtotal
) {
}
