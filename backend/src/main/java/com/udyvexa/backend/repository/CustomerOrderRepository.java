package com.udyvexa.backend.repository;

import java.util.Optional;
import java.time.Instant;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Lock;

import com.udyvexa.backend.entity.CustomerOrder;
import jakarta.persistence.LockModeType;

public interface CustomerOrderRepository extends JpaRepository<CustomerOrder, Long> {

    Optional<CustomerOrder> findByCustomer_IdAndIdempotencyKey(Long customerId, String idempotencyKey);

    Optional<CustomerOrder> findByOrderNumber(String orderNumber);

    Optional<CustomerOrder> findByIdAndCustomer_Id(Long id, Long customerId);

    Page<CustomerOrder> findByCustomer_IdOrderByCreatedAtDesc(Long customerId, Pageable pageable);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select orderRecord from CustomerOrder orderRecord where orderRecord.id = :orderId")
    Optional<CustomerOrder> findByIdForUpdate(@Param("orderId") Long orderId);

    @Query(value = """
        SELECT o.id AS "id",
               o.order_number AS "orderNumber",
               u.full_name AS "customerName",
               u.email AS "customerEmail",
               o.created_at AS "orderDate",
               o.total_amount AS "totalAmount",
               o.order_status AS "orderStatus",
               o.payment_status AS "paymentStatus",
               COALESCE(SUM(oi.quantity), 0) AS "itemCount"
        FROM orders o
        JOIN users u ON u.id = o.customer_id
        LEFT JOIN order_items oi ON oi.order_id = o.id
        GROUP BY o.id, u.full_name, u.email
        ORDER BY o.created_at DESC
        """,
        countQuery = "SELECT COUNT(*) FROM orders",
        nativeQuery = true)
    Page<AdminOrderProjection> findAdminOrders(Pageable pageable);

    @Query(value = """
        SELECT COUNT(*) AS "totalOrders",
               COUNT(*) FILTER (WHERE o.order_status = 'PENDING') AS "pendingOrders",
               COUNT(*) FILTER (WHERE o.order_status = 'CONFIRMED') AS "confirmedOrders",
               COUNT(*) FILTER (WHERE o.order_status = 'PROCESSING') AS "processingOrders",
               COUNT(*) FILTER (WHERE o.order_status = 'SHIPPED') AS "shippedOrders",
               COUNT(*) FILTER (WHERE o.order_status = 'DELIVERED') AS "deliveredOrders",
               COUNT(*) FILTER (WHERE o.order_status = 'CANCELLED') AS "cancelledOrders",
               COUNT(*) FILTER (WHERE o.payment_status = 'PAID' AND o.order_status <> 'CANCELLED') AS "eligiblePaidOrders",
               COALESCE(SUM(CASE WHEN o.payment_status IN ('PAID', 'REFUNDED')
                                 AND o.order_status <> 'CANCELLED' THEN o.total_amount ELSE 0 END), 0) AS "grossSales",
               COALESCE(SUM(CASE WHEN o.payment_status = 'REFUNDED'
                                 AND o.order_status <> 'CANCELLED' THEN o.total_amount ELSE 0 END), 0) AS "refunds",
               COALESCE((SELECT SUM(oi.quantity)
                         FROM order_items oi
                         JOIN orders sold ON sold.id = oi.order_id
                         WHERE sold.order_status <> 'CANCELLED'), 0) AS "totalUnitsSold"
        FROM orders o
        """, nativeQuery = true)
    OverviewProjection findOverview();

    @Query(value = """
        SELECT TO_CHAR(date_trunc(:granularity, o.created_at AT TIME ZONE 'UTC'), 'YYYY-MM-DD') AS "bucketDate",
               SUM(CASE WHEN o.payment_status = 'PAID' THEN o.total_amount
                        WHEN o.payment_status = 'REFUNDED' THEN -o.total_amount ELSE 0 END) AS "revenue"
        FROM orders o
        WHERE o.order_status <> 'CANCELLED'
          AND o.payment_status IN ('PAID', 'REFUNDED')
          AND o.created_at >= :start
          AND o.created_at < :endExclusive
        GROUP BY 1
        ORDER BY 1
        """, nativeQuery = true)
    List<RevenueBucketProjection> findRevenueBuckets(
            @Param("granularity") String granularity,
            @Param("start") Instant start,
            @Param("endExclusive") Instant endExclusive);

    @Query(value = """
        SELECT o.order_number AS "orderNumber",
               u.full_name AS "customerName",
               u.email AS "customerEmail",
               o.created_at AS "orderDate",
               o.total_amount AS "totalAmount",
               o.order_status AS "orderStatus",
               o.payment_status AS "paymentStatus",
               COALESCE(SUM(oi.quantity), 0) AS "itemCount"
        FROM orders o
        JOIN users u ON u.id = o.customer_id
        LEFT JOIN order_items oi ON oi.order_id = o.id
        GROUP BY o.id, u.full_name, u.email
        ORDER BY o.created_at DESC
        LIMIT 10
        """, nativeQuery = true)
    List<RecentOrderProjection> findRecentOrders();

    @Query(value = """
        SELECT oi.product_id AS "productId",
               oi.product_name AS "productName",
               oi.product_image AS "productImage",
               oi.product_category AS "productCategory",
               SUM(oi.quantity) AS "quantitySold",
               SUM(oi.subtotal) AS "totalSales"
        FROM order_items oi
        JOIN orders o ON o.id = oi.order_id
        WHERE o.order_status <> 'CANCELLED'
        GROUP BY oi.product_id, oi.product_name, oi.product_image, oi.product_category
        ORDER BY SUM(oi.quantity) DESC, SUM(oi.subtotal) DESC, oi.product_name ASC
        LIMIT :limit
        """, nativeQuery = true)
    List<BestSellerProjection> findBestSellers(@Param("limit") int limit);

    @Query(value = """
        SELECT oi.product_category AS "productCategory",
               COALESCE(SUM(CASE WHEN o.order_status <> 'CANCELLED' THEN oi.quantity ELSE 0 END), 0) AS "unitsSold",
               COALESCE(SUM(CASE WHEN o.order_status <> 'CANCELLED' AND o.payment_status = 'PAID'
                                 THEN oi.subtotal ELSE 0 END), 0) AS "revenue"
        FROM order_items oi
        JOIN orders o ON o.id = oi.order_id
        GROUP BY oi.product_category
        """, nativeQuery = true)
    List<CategorySalesProjection> findCategorySales();

    interface OverviewProjection {
        Long getTotalOrders();
        Long getPendingOrders();
        Long getConfirmedOrders();
        Long getProcessingOrders();
        Long getShippedOrders();
        Long getDeliveredOrders();
        Long getCancelledOrders();
        Long getEligiblePaidOrders();
        java.math.BigDecimal getGrossSales();
        java.math.BigDecimal getRefunds();
        Long getTotalUnitsSold();
    }

    interface RevenueBucketProjection {
        String getBucketDate();
        java.math.BigDecimal getRevenue();
    }

    interface RecentOrderProjection {
        String getOrderNumber();
        String getCustomerName();
        String getCustomerEmail();
        Instant getOrderDate();
        java.math.BigDecimal getTotalAmount();
        String getOrderStatus();
        String getPaymentStatus();
        Long getItemCount();
    }

    interface BestSellerProjection {
        Long getProductId();
        String getProductName();
        String getProductImage();
        String getProductCategory();
        Long getQuantitySold();
        java.math.BigDecimal getTotalSales();
    }

    interface CategorySalesProjection {
        String getProductCategory();
        Long getUnitsSold();
        java.math.BigDecimal getRevenue();
    }

    interface AdminOrderProjection {
        Long getId();
        String getOrderNumber();
        String getCustomerName();
        String getCustomerEmail();
        Instant getOrderDate();
        java.math.BigDecimal getTotalAmount();
        String getOrderStatus();
        String getPaymentStatus();
        Long getItemCount();
    }
}
