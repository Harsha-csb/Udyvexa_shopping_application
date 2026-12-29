package com.udyvexa.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record RevenuePointResponse(LocalDate date, BigDecimal revenue) {
}
