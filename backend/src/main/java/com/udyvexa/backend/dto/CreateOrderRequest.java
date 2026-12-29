package com.udyvexa.backend.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

public record CreateOrderRequest(
    @NotEmpty @Size(max = 100) List<@Valid CreateOrderItemRequest> items,
    @NotBlank @Size(max = 30) String paymentMethod,
    @NotBlank @Size(max = 2000) String shippingAddress
) {
}
