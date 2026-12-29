package com.udyvexa.backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.udyvexa.backend.dto.CreateOrderRequest;
import com.udyvexa.backend.dto.OrderResponse;
import com.udyvexa.backend.dto.PageResponse;
import com.udyvexa.backend.service.OrderService;

import jakarta.validation.Valid;

@Validated
@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orders;

    public OrderController(OrderService orders) {
        this.orders = orders;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse createOrder(
            Authentication authentication,
            @RequestHeader("Idempotency-Key") String idempotencyKey,
            @Valid @RequestBody CreateOrderRequest request) {
        return orders.createOrder(authentication.getName(), idempotencyKey, request);
    }

    @GetMapping("/my-orders")
    public PageResponse<OrderResponse> getMyOrders(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return orders.getMyOrders(authentication.getName(), page, size);
    }

    @GetMapping("/{id}")
    public OrderResponse getMyOrder(Authentication authentication, @PathVariable Long id) {
        return orders.getMyOrder(authentication.getName(), id);
    }

    @PutMapping("/{id}/cancel")
    public OrderResponse cancelMyOrder(Authentication authentication, @PathVariable Long id) {
        return orders.cancelMyOrder(authentication.getName(), id);
    }
}
