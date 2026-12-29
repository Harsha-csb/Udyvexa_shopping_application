package com.udyvexa.backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record CreateOrderItemRequest(
    @NotNull @Positive Long productId,
    @NotBlank @Size(max = 40) String category,
    @NotNull @Min(1) @Max(100) Integer quantity
) {
}
