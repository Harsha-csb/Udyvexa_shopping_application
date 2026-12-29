package com.udyvexa.backend.dto;

import com.udyvexa.backend.entity.OrderStatus;

import jakarta.validation.constraints.NotNull;

public record UpdateOrderStatusRequest(@NotNull OrderStatus orderStatus) {
}
