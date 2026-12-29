package com.udyvexa.backend.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.udyvexa.backend.dto.BestSellerResponse;
import com.udyvexa.backend.dto.CategorySalesResponse;
import com.udyvexa.backend.dto.OrdersSummaryResponse;
import com.udyvexa.backend.dto.OverviewAnalyticsResponse;
import com.udyvexa.backend.dto.RecentOrderResponse;
import com.udyvexa.backend.dto.RevenuePointResponse;
import com.udyvexa.backend.repository.CustomerOrderRepository;
import com.udyvexa.backend.repository.CustomerOrderRepository.BestSellerProjection;
import com.udyvexa.backend.repository.CustomerOrderRepository.CategorySalesProjection;
import com.udyvexa.backend.repository.CustomerOrderRepository.OverviewProjection;
import com.udyvexa.backend.repository.UserRepository;

@Service
@Transactional(readOnly = true)
public class AdminAnalyticsService {

    private static final BigDecimal ZERO = BigDecimal.ZERO.setScale(2);

    private final CustomerOrderRepository orders;
    private final UserRepository users;
    private final ProductCatalogService catalog;

    public AdminAnalyticsService(
            CustomerOrderRepository orders,
            UserRepository users,
            ProductCatalogService catalog) {
        this.orders = orders;
        this.users = users;
        this.catalog = catalog;
    }

    public OverviewAnalyticsResponse overview() {
        OverviewProjection data = orders.findOverview();
        BigDecimal grossSales = money(data.getGrossSales());
        BigDecimal refunds = money(data.getRefunds());
        BigDecimal netRevenue = grossSales.subtract(refunds).setScale(2, RoundingMode.HALF_UP);
        long eligiblePaidOrders = value(data.getEligiblePaidOrders());
        BigDecimal averageOrderValue = eligiblePaidOrders == 0
                ? ZERO
                : netRevenue.divide(BigDecimal.valueOf(eligiblePaidOrders), 2, RoundingMode.HALF_UP);

        return new OverviewAnalyticsResponse(
                netRevenue,
                grossSales,
                refunds,
                netRevenue,
                value(data.getTotalOrders()),
                users.countByRole("CUSTOMER"),
                catalog.countAllProducts(),
                averageOrderValue,
                value(data.getPendingOrders()),
                value(data.getDeliveredOrders()),
                value(data.getCancelledOrders()),
                value(data.getTotalUnitsSold()));
    }

    public List<RevenuePointResponse> revenue(String period) {
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        LocalDate firstBucket;
        LocalDate endExclusive;
        String granularity;
        switch (period == null ? "" : period.trim().toLowerCase(java.util.Locale.ROOT)) {
            case "7days" -> {
                firstBucket = today.minusDays(6);
                endExclusive = today.plusDays(1);
                granularity = "day";
            }
            case "30days" -> {
                firstBucket = today.minusDays(29);
                endExclusive = today.plusDays(1);
                granularity = "day";
            }
            case "90days" -> {
                firstBucket = today.minusDays(89);
                endExclusive = today.plusDays(1);
                granularity = "day";
            }
            case "12months" -> {
                firstBucket = YearMonth.from(today).minusMonths(11).atDay(1);
                endExclusive = YearMonth.from(today).plusMonths(1).atDay(1);
                granularity = "month";
            }
            default -> throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Period must be 7days, 30days, 90days, or 12months");
        }

        Instant startInstant = firstBucket.atStartOfDay().toInstant(ZoneOffset.UTC);
        Instant endInstant = endExclusive.atStartOfDay().toInstant(ZoneOffset.UTC);
        Map<LocalDate, BigDecimal> revenueByDate = new HashMap<>();
        orders.findRevenueBuckets(granularity, startInstant, endInstant).forEach(bucket ->
                revenueByDate.put(LocalDate.parse(bucket.getBucketDate()), money(bucket.getRevenue())));

        List<RevenuePointResponse> points = new ArrayList<>();
        for (LocalDate bucketDate = firstBucket; bucketDate.isBefore(endExclusive);
                bucketDate = granularity.equals("day") ? bucketDate.plusDays(1) : bucketDate.plusMonths(1)) {
            points.add(new RevenuePointResponse(bucketDate, revenueByDate.getOrDefault(bucketDate, ZERO)));
        }
        return points;
    }

    public List<ProductCatalogService.InventoryProduct> lowStock() {
        return catalog.findLowStockProducts();
    }

    public List<RecentOrderResponse> recentOrders() {
        return orders.findRecentOrders().stream()
                .map(order -> new RecentOrderResponse(
                        order.getOrderNumber(),
                        order.getCustomerName(),
                        order.getCustomerEmail(),
                        order.getOrderDate(),
                        order.getTotalAmount(),
                        order.getOrderStatus(),
                        order.getPaymentStatus(),
                        order.getItemCount()))
                .toList();
    }

    public List<BestSellerResponse> bestSellers(int limit) {
        if (limit != 5 && limit != 10) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Limit must be 5 or 10");
        }

        return orders.findBestSellers(limit).stream()
                .map(this::toBestSeller)
                .toList();
    }

    public List<CategorySalesResponse> categorySales() {
        Map<String, CategorySalesProjection> salesByCategory = new HashMap<>();
        List<CategorySalesProjection> categorySales = orders.findCategorySales();
        for (CategorySalesProjection sales : categorySales) {
            salesByCategory.put(sales.getProductCategory(), sales);
        }

        BigDecimal totalSales = categorySales.stream()
                .map(sales -> money(sales.getRevenue()))
                .reduce(ZERO, BigDecimal::add);

        List<CategorySalesResponse> result = new ArrayList<>();
        for (ProductCatalogService.CategoryDefinition category : ProductCatalogService.CATEGORIES) {
            CategorySalesProjection sales = salesByCategory.get(category.key());
            BigDecimal revenue = sales == null ? ZERO : money(sales.getRevenue());
            BigDecimal percentage = totalSales.signum() == 0
                    ? ZERO
                    : revenue.multiply(BigDecimal.valueOf(100))
                            .divide(totalSales, 2, RoundingMode.HALF_UP);
            result.add(new CategorySalesResponse(
                    category.key(),
                    category.label(),
                    sales == null ? 0L : value(sales.getUnitsSold()),
                    revenue,
                    percentage));
        }
        return result;
    }

    public OrdersSummaryResponse ordersSummary() {
        OverviewProjection data = orders.findOverview();
        return new OrdersSummaryResponse(
                value(data.getPendingOrders()),
                value(data.getConfirmedOrders()),
                value(data.getProcessingOrders()),
                value(data.getShippedOrders()),
                value(data.getDeliveredOrders()),
                value(data.getCancelledOrders()));
    }

    private BestSellerResponse toBestSeller(BestSellerProjection product) {
        return new BestSellerResponse(
                product.getProductId(),
                product.getProductName(),
                product.getProductImage(),
                product.getProductCategory(),
                catalog.categoryLabel(product.getProductCategory()),
                value(product.getQuantitySold()),
                money(product.getTotalSales()));
    }

    private BigDecimal money(BigDecimal amount) {
        return amount == null ? ZERO : amount.setScale(2, RoundingMode.HALF_UP);
    }

    private long value(Long number) {
        return number == null ? 0L : number;
    }
}
