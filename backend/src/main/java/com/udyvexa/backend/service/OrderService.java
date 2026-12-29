package com.udyvexa.backend.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.udyvexa.backend.dto.CreateOrderItemRequest;
import com.udyvexa.backend.dto.CreateOrderRequest;
import com.udyvexa.backend.dto.AdminOrderItemResponse;
import com.udyvexa.backend.dto.AdminOrderResponse;
import com.udyvexa.backend.dto.OrderItemResponse;
import com.udyvexa.backend.dto.OrderResponse;
import com.udyvexa.backend.dto.PageResponse;
import com.udyvexa.backend.entity.CustomerOrder;
import com.udyvexa.backend.entity.OrderItem;
import com.udyvexa.backend.entity.OrderStatus;
import com.udyvexa.backend.entity.PaymentStatus;
import com.udyvexa.backend.entity.ProductBase;
import com.udyvexa.backend.entity.User;
import com.udyvexa.backend.repository.CustomerOrderRepository;
import com.udyvexa.backend.repository.OrderItemRepository;
import com.udyvexa.backend.repository.UserRepository;

@Service
public class OrderService {

    private static final BigDecimal FREE_DELIVERY_THRESHOLD = new BigDecimal("999.00");
    private static final BigDecimal DELIVERY_FEE = new BigDecimal("99.00");

    private final CustomerOrderRepository orders;
    private final OrderItemRepository orderItems;
    private final UserRepository users;
    private final ProductCatalogService catalog;

    public OrderService(
            CustomerOrderRepository orders,
            OrderItemRepository orderItems,
            UserRepository users,
            ProductCatalogService catalog) {
        this.orders = orders;
        this.orderItems = orderItems;
        this.users = users;
        this.catalog = catalog;
    }

    @Transactional
    public OrderResponse createOrder(String email, String idempotencyKey, CreateOrderRequest request) {
        String clientKey = idempotencyKey == null ? "" : idempotencyKey.trim();
        if (clientKey.isEmpty() || clientKey.length() > 60) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A valid Idempotency-Key is required");
        }

        User customer = findCustomer(email);
        String key = customer.getId() + ":" + clientKey;
        Map<ProductKey, Integer> quantities = normalizeItems(request.items());
        String normalizedPaymentMethod = request.paymentMethod().trim().toLowerCase(java.util.Locale.ROOT);
        if (!List.of("cod", "upi", "card").contains(normalizedPaymentMethod)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported payment method");
        }
        String fingerprint = fingerprint(quantities, normalizedPaymentMethod, request.shippingAddress());

        Optional<CustomerOrder> existing = orders.findByCustomer_IdAndIdempotencyKey(customer.getId(), key);
        if (existing.isPresent()) {
            if (!existing.get().getRequestFingerprint().equals(fingerprint)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "This Idempotency-Key was already used for a different order");
            }
            return toResponse(existing.get(), orderItems.findByOrder_Id(existing.get().getId()));
        }

        CustomerOrder order = new CustomerOrder();
        order.setOrderNumber("UDY-" + java.util.UUID.randomUUID().toString()
                .replace("-", "").substring(0, 12).toUpperCase(java.util.Locale.ROOT));
        order.setIdempotencyKey(key);
        order.setRequestFingerprint(fingerprint);
        order.setCustomer(customer);
        order.setPaymentMethod(normalizedPaymentMethod);
        order.setShippingAddress(request.shippingAddress().trim());
        order.setOrderStatus(OrderStatus.PENDING);
        order.setPaymentStatus(PaymentStatus.PENDING);

        BigDecimal itemsTotal = BigDecimal.ZERO.setScale(2);
        for (Map.Entry<ProductKey, Integer> entry : sortedEntries(quantities)) {
            ProductKey keyForProduct = entry.getKey();
            int quantity = entry.getValue();
            ProductBase product = catalog.findByIdForUpdate(keyForProduct.category(), keyForProduct.productId());

            if (product.getPrice() == null || product.getPrice().signum() < 0) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Product price is unavailable");
            }

            int availableStock = product.getStock() == null ? 0 : product.getStock();
            if (availableStock < quantity) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Insufficient stock for " + product.getName());
            }

            BigDecimal unitPrice = product.getPrice().setScale(2, RoundingMode.HALF_UP);
            BigDecimal subtotal = unitPrice.multiply(BigDecimal.valueOf(quantity))
                    .setScale(2, RoundingMode.HALF_UP);
            itemsTotal = itemsTotal.add(subtotal);
            product.setStock(availableStock - quantity);

            OrderItem item = new OrderItem();
            item.setProductId(product.getId());
            item.setProductName(product.getName());
            item.setProductImage(product.getImageUrl());
            item.setProductCategory(keyForProduct.category());
            item.setQuantity(quantity);
            item.setUnitPrice(unitPrice);
            item.setSubtotal(subtotal);
            order.addItem(item);
        }

        BigDecimal shippingFee = itemsTotal.compareTo(FREE_DELIVERY_THRESHOLD) < 0
                ? DELIVERY_FEE : BigDecimal.ZERO.setScale(2);
        order.setShippingFee(shippingFee);
        order.setTotalAmount(itemsTotal.add(shippingFee).setScale(2, RoundingMode.HALF_UP));

        CustomerOrder saved = orders.saveAndFlush(order);
        return toResponse(saved, saved.getItems());
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderResponse> getMyOrders(String email, int page, int size) {
        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Page must be non-negative and size must be 1-100");
        }

        User customer = findCustomer(email);
        Page<CustomerOrder> results = orders.findByCustomer_IdOrderByCreatedAtDesc(
                customer.getId(), PageRequest.of(page, size));
        List<Long> orderIds = results.getContent().stream().map(CustomerOrder::getId).toList();
        Map<Long, List<OrderItem>> itemsByOrder = orderIds.isEmpty()
                ? Map.of()
                : groupItems(orderItems.findByOrder_IdIn(orderIds));

        Page<OrderResponse> responsePage = results.map(
                order -> toResponse(order, itemsByOrder.getOrDefault(order.getId(), List.of())));
        return new PageResponse<>(
                responsePage.getContent(),
                responsePage.getNumber(),
                responsePage.getSize(),
                responsePage.getTotalElements(),
                responsePage.getTotalPages());
    }

    @Transactional(readOnly = true)
    public OrderResponse getMyOrder(String email, Long orderId) {
        User customer = findCustomer(email);
        CustomerOrder order = orders.findByIdAndCustomer_Id(orderId, customer.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        return toResponse(order, orderItems.findByOrder_Id(order.getId()));
    }

    @Transactional
    public OrderResponse cancelMyOrder(String email, Long orderId) {
        User customer = findCustomer(email);
        CustomerOrder order = orders.findByIdForUpdate(orderId)
                .filter(record -> record.getCustomer().getId().equals(customer.getId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));

        if (order.getOrderStatus() == OrderStatus.CANCELLED) {
            return toResponse(order, orderItems.findByOrder_Id(order.getId()));
        }
        if (order.getOrderStatus() != OrderStatus.PENDING && order.getOrderStatus() != OrderStatus.CONFIRMED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This order can no longer be cancelled");
        }
        if (order.getPaymentStatus() == PaymentStatus.PAID || order.getPaymentStatus() == PaymentStatus.REFUNDED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Paid orders require a verified refund before cancellation");
        }

        List<OrderItem> items = orderItems.findByOrder_Id(order.getId());
        restoreInventory(items);
        order.setOrderStatus(OrderStatus.CANCELLED);
        orders.save(order);
        return toResponse(order, items);
    }

    @Transactional(readOnly = true)
    public PageResponse<AdminOrderResponse> getAdminOrders(int page, int size) {
        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Page must be non-negative and size must be 1-100");
        }
        Page<CustomerOrderRepository.AdminOrderProjection> projectionPage =
                orders.findAdminOrders(PageRequest.of(page, size));
        List<Long> orderIds = projectionPage.getContent().stream()
                .map(CustomerOrderRepository.AdminOrderProjection::getId)
                .toList();
        Map<Long, List<OrderItem>> itemsByOrder = orderIds.isEmpty()
                ? Map.of()
                : groupItems(orderItems.findByOrder_IdIn(orderIds));

        Page<AdminOrderResponse> responsePage = projectionPage.map(order -> new AdminOrderResponse(
                order.getId(),
                order.getOrderNumber(),
                order.getCustomerName(),
                order.getCustomerEmail(),
                order.getOrderDate(),
                order.getTotalAmount(),
                order.getOrderStatus(),
                order.getPaymentStatus(),
                order.getItemCount(),
                toAdminItemResponses(itemsByOrder.getOrDefault(order.getId(), List.of()))));
        return new PageResponse<>(
                responsePage.getContent(),
                responsePage.getNumber(),
                responsePage.getSize(),
                responsePage.getTotalElements(),
                responsePage.getTotalPages());
    }

    @Transactional
    public AdminOrderResponse updateOrderStatus(Long orderId, OrderStatus nextStatus) {
        CustomerOrder order = orders.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        OrderStatus currentStatus = order.getOrderStatus();
        if (currentStatus == nextStatus) {
            return toAdminOrder(order);
        }
        if (!isAllowedTransition(currentStatus, nextStatus)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Order cannot move from " + currentStatus + " to " + nextStatus);
        }
        if (nextStatus == OrderStatus.CANCELLED) {
            if (order.getPaymentStatus() == PaymentStatus.PAID
                    || order.getPaymentStatus() == PaymentStatus.REFUNDED) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Paid orders require a verified refund before cancellation");
            }
            restoreInventory(orderItems.findByOrder_Id(order.getId()));
        }

        order.setOrderStatus(nextStatus);
        orders.save(order);
        return toAdminOrder(order);
    }

    private User findCustomer(String email) {
        return users.findByEmail(email.trim().toLowerCase(java.util.Locale.ROOT))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated customer not found"));
    }

    private void restoreInventory(List<OrderItem> items) {
        for (OrderItem item : items) {
            catalog.findByIdForUpdateIfPresent(item.getProductCategory(), item.getProductId())
                    .ifPresent(product -> product.setStock(
                            (product.getStock() == null ? 0 : product.getStock()) + item.getQuantity()));
        }
    }

    private boolean isAllowedTransition(OrderStatus current, OrderStatus next) {
        return switch (current) {
            case PENDING -> next == OrderStatus.CONFIRMED || next == OrderStatus.CANCELLED;
            case CONFIRMED -> next == OrderStatus.PROCESSING
                    || next == OrderStatus.SHIPPED || next == OrderStatus.CANCELLED;
            case PROCESSING -> next == OrderStatus.SHIPPED || next == OrderStatus.CANCELLED;
            case SHIPPED -> next == OrderStatus.DELIVERED;
            case DELIVERED, CANCELLED -> false;
        };
    }

    private Map<ProductKey, Integer> normalizeItems(List<CreateOrderItemRequest> requestedItems) {
        if (requestedItems == null || requestedItems.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "At least one product is required");
        }

        Map<ProductKey, Integer> quantities = new TreeMap<>(
                Comparator.comparing(ProductKey::category).thenComparing(ProductKey::productId));
        for (CreateOrderItemRequest item : requestedItems) {
            if (item == null || item.productId() == null || item.productId() <= 0
                    || item.quantity() == null || item.quantity() < 1 || item.quantity() > 100) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid product or quantity");
            }
            String category = catalog.canonicalCategory(item.category());
            ProductKey key = new ProductKey(category, item.productId());
            int combinedQuantity = quantities.getOrDefault(key, 0) + item.quantity();
            if (combinedQuantity > 100) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Maximum quantity per product is 100");
            }
            quantities.put(key, combinedQuantity);
        }
        return quantities;
    }

    private String fingerprint(Map<ProductKey, Integer> quantities, String paymentMethod, String shippingAddress) {
        StringBuilder canonical = new StringBuilder();
        sortedEntries(quantities).forEach(entry -> canonical
                .append(entry.getKey().category()).append(':')
                .append(entry.getKey().productId()).append(':')
                .append(entry.getValue()).append(';'));
        canonical.append('|').append(paymentMethod.trim().toLowerCase(java.util.Locale.ROOT))
                .append('|').append(shippingAddress.trim());

        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                    .digest(canonical.toString().getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is required by the Java runtime", exception);
        }
    }

    private List<Map.Entry<ProductKey, Integer>> sortedEntries(Map<ProductKey, Integer> quantities) {
        List<Map.Entry<ProductKey, Integer>> entries = new ArrayList<>(quantities.entrySet());
        entries.sort(Map.Entry.comparingByKey(
                Comparator.comparing(ProductKey::category).thenComparing(ProductKey::productId)));
        return entries;
    }

    private Map<Long, List<OrderItem>> groupItems(List<OrderItem> items) {
        Map<Long, List<OrderItem>> grouped = new HashMap<>();
        for (OrderItem item : items) {
            grouped.computeIfAbsent(item.getOrder().getId(), ignored -> new ArrayList<>()).add(item);
        }
        return grouped;
    }

    private OrderResponse toResponse(CustomerOrder order, List<OrderItem> items) {
        List<OrderItemResponse> itemResponses = items.stream()
                .map(item -> new OrderItemResponse(
                        item.getProductId(),
                        item.getProductName(),
                        item.getProductImage(),
                        item.getProductCategory(),
                        item.getQuantity(),
                        item.getUnitPrice(),
                        item.getSubtotal()))
                .toList();

        return new OrderResponse(
                order.getId(),
                order.getOrderNumber(),
                order.getTotalAmount(),
                order.getShippingFee(),
                order.getOrderStatus(),
                order.getPaymentStatus(),
                order.getPaymentMethod(),
                order.getShippingAddress(),
                order.getCreatedAt(),
                order.getUpdatedAt(),
                itemResponses);
    }

    private AdminOrderResponse toAdminOrder(CustomerOrder order) {
        List<OrderItem> items = orderItems.findByOrder_Id(order.getId());
        long itemCount = items.stream()
                .mapToLong(OrderItem::getQuantity)
                .sum();
        User customer = order.getCustomer();
        return new AdminOrderResponse(
                order.getId(),
                order.getOrderNumber(),
                customer.getFullName(),
                customer.getEmail(),
                order.getCreatedAt(),
                order.getTotalAmount(),
                order.getOrderStatus().name(),
                order.getPaymentStatus().name(),
                itemCount,
                toAdminItemResponses(items));
    }

    private List<AdminOrderItemResponse> toAdminItemResponses(List<OrderItem> items) {
        return items.stream()
                .map(item -> new AdminOrderItemResponse(
                        item.getProductName(),
                        item.getProductCategory(),
                        item.getProductImage(),
                        item.getQuantity(),
                        item.getUnitPrice(),
                        item.getSubtotal()))
                .toList();
    }

    private record ProductKey(String category, Long productId) {}
}
