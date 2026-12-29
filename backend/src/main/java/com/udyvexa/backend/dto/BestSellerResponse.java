package com.udyvexa.backend.dto;

import java.math.BigDecimal;

public record BestSellerResponse(
    Long productId,
    String productName,
    String productImage,
    String productCategory,
    String categoryName,
    Long quantitySold,
    BigDecimal totalSales
) {
}
