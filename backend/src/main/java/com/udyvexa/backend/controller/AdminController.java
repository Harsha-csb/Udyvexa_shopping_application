package com.udyvexa.backend.controller;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.udyvexa.backend.entity.User;
import com.udyvexa.backend.repository.UserRepository;
import com.udyvexa.backend.service.ProductCatalogService;
import com.udyvexa.backend.service.ProductCatalogService.CategoryDefinition;
import com.udyvexa.backend.service.AdminAnalyticsService;
import com.udyvexa.backend.dto.BestSellerResponse;
import com.udyvexa.backend.dto.AdminOrderResponse;
import com.udyvexa.backend.dto.CategorySalesResponse;
import com.udyvexa.backend.dto.OrdersSummaryResponse;
import com.udyvexa.backend.dto.OverviewAnalyticsResponse;
import com.udyvexa.backend.dto.PageResponse;
import com.udyvexa.backend.dto.RecentOrderResponse;
import com.udyvexa.backend.dto.RevenuePointResponse;
import com.udyvexa.backend.dto.UpdateOrderStatusRequest;
import com.udyvexa.backend.service.OrderService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private static final List<CategoryDefinition> CATEGORIES = ProductCatalogService.CATEGORIES;

    private final ProductCatalogService catalog;
    private final UserRepository users;
    private final AdminAnalyticsService analytics;
    private final OrderService orders;

    public AdminController(
            ProductCatalogService catalog,
            UserRepository users,
            AdminAnalyticsService analytics,
            OrderService orders) {
        this.catalog = catalog;
        this.users = users;
        this.analytics = analytics;
        this.orders = orders;
    }

    @GetMapping("/orders")
    public PageResponse<AdminOrderResponse> orders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return orders.getAdminOrders(page, size);
    }

    @PutMapping("/orders/{id}/status")
    public AdminOrderResponse updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateOrderStatusRequest request) {
        return orders.updateOrderStatus(id, request.orderStatus());
    }

    @GetMapping("/analytics/overview")
    public OverviewAnalyticsResponse analyticsOverview() {
        return analytics.overview();
    }

    @GetMapping("/analytics/revenue")
    public List<RevenuePointResponse> revenue(@RequestParam(defaultValue = "7days") String period) {
        return analytics.revenue(period);
    }

    @GetMapping("/analytics/low-stock")
    public List<ProductCatalogService.InventoryProduct> lowStock() {
        return analytics.lowStock();
    }

    @GetMapping("/analytics/recent-orders")
    public List<RecentOrderResponse> recentOrders() {
        return analytics.recentOrders();
    }

    @GetMapping("/analytics/best-sellers")
    public List<BestSellerResponse> bestSellers(@RequestParam(defaultValue = "5") int limit) {
        return analytics.bestSellers(limit);
    }

    @GetMapping("/analytics/category-sales")
    public List<CategorySalesResponse> categorySales() {
        return analytics.categorySales();
    }

    @GetMapping("/analytics/orders-summary")
    public OrdersSummaryResponse ordersSummary() {
        return analytics.ordersSummary();
    }

    @GetMapping("/dashboard")
    public Map<String, Long> dashboard() {
        long productCount = catalog.countAllProducts();
        long lowStockCount = catalog.findLowStockProducts().size();
        long customerCount = users.countByRole("CUSTOMER");

        return Map.of(
            "totalProducts", productCount,
            "totalCategories", (long) CATEGORIES.size(),
            "totalCustomers", customerCount,
            "lowStockProducts", lowStockCount
        );
    }

    @GetMapping("/categories")
    public List<CategorySummary> categories() {
        List<CategorySummary> summaries = new ArrayList<>();
        for (CategoryDefinition category : CATEGORIES) {
            summaries.add(new CategorySummary(
                category.key(),
                category.label(),
                catalog.findAll(category.key()).size()
            ));
        }
        return summaries;
    }

    @GetMapping("/customers")
    public List<CustomerSummary> customers() {
        return users.findAll().stream()
            .filter(user -> "CUSTOMER".equals(user.getRole()))
            .map(AdminController::toCustomerSummary)
            .toList();
    }

    private static CustomerSummary toCustomerSummary(User user) {
        return new CustomerSummary(
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            user.getPhone(),
            user.getCreatedAt()
        );
    }

    public record CategorySummary(String key, String name, int productCount) {}

    public record CustomerSummary(
        Long customerId,
        String fullName,
        String email,
        String phone,
        LocalDateTime registrationDate
    ) {}
}
