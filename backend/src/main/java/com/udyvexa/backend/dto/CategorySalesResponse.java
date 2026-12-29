package com.udyvexa.backend.dto;

import java.math.BigDecimal;

public record CategorySalesResponse(
    String category,
    String categoryName,
    Long unitsSold,
    BigDecimal revenue,
    BigDecimal percentageOfTotal
) {
}
