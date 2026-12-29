package com.udyvexa.backend;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;

import java.math.BigDecimal;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import com.udyvexa.backend.entity.Shoe;
import com.udyvexa.backend.entity.CustomerOrder;
import com.udyvexa.backend.entity.OrderStatus;
import com.udyvexa.backend.entity.PaymentStatus;
import com.udyvexa.backend.entity.User;
import com.udyvexa.backend.repository.CustomerOrderRepository;
import com.udyvexa.backend.repository.ShoeRepository;
import com.udyvexa.backend.repository.UserRepository;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class OrderApiTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ShoeRepository shoes;

    @Autowired
    private UserRepository users;

    @Autowired
    private CustomerOrderRepository orders;

    @Test
    void customerOrderUsesDatabasePriceDecrementsStockAndIsIdempotent() throws Exception {
        User customer = createCustomer();
        Shoe shoe = createShoe(new BigDecimal("1200.00"), 3);
        String key = UUID.randomUUID().toString();
        String body = orderBody(shoe.getId(), 2);

        var firstResponse = mockMvc.perform(post("/api/orders")
                .with(user(customer.getEmail()).roles("CUSTOMER"))
                .with(csrf())
                .header("Idempotency-Key", key)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.totalAmount").value(2400.00))
            .andExpect(jsonPath("$.orderStatus").value("PENDING"))
            .andExpect(jsonPath("$.paymentStatus").value("PENDING"))
            .andReturn();

        Number responseOrderId = com.jayway.jsonpath.JsonPath.read(
                firstResponse.getResponse().getContentAsString(), "$.id");
        long orderId = responseOrderId.longValue();
        mockMvc.perform(post("/api/orders")
                .with(user(customer.getEmail()).roles("CUSTOMER"))
                .with(csrf())
                .header("Idempotency-Key", key)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.id").value(orderId));

        org.junit.jupiter.api.Assertions.assertEquals(1, shoes.findById(shoe.getId()).orElseThrow().getStock());
    }

    @Test
    void invalidProductsAndInsufficientStockAreRejectedWithoutChangingInventory() throws Exception {
        User customer = createCustomer();
        Shoe shoe = createShoe(new BigDecimal("25.00"), 1);

        mockMvc.perform(post("/api/orders")
                .with(user(customer.getEmail()).roles("CUSTOMER"))
                .with(csrf())
                .header("Idempotency-Key", UUID.randomUUID().toString())
                .contentType(MediaType.APPLICATION_JSON)
                .content(orderBody(shoe.getId(), 2)))
            .andExpect(status().isConflict());
        org.junit.jupiter.api.Assertions.assertEquals(1, shoes.findById(shoe.getId()).orElseThrow().getStock());

        mockMvc.perform(post("/api/orders")
                .with(user(customer.getEmail()).roles("CUSTOMER"))
                .with(csrf())
                .header("Idempotency-Key", UUID.randomUUID().toString())
                .contentType(MediaType.APPLICATION_JSON)
                .content(orderBody(Long.MAX_VALUE, 1)))
            .andExpect(status().isNotFound());
    }

    @Test
    void eligibleCancellationRestoresStockAndOrderDetailsArePrivate() throws Exception {
        User customer = createCustomer();
        User anotherCustomer = createCustomer();
        Shoe shoe = createShoe(new BigDecimal("1200.00"), 2);

        var created = mockMvc.perform(post("/api/orders")
                .with(user(customer.getEmail()).roles("CUSTOMER"))
                .with(csrf())
                .header("Idempotency-Key", UUID.randomUUID().toString())
                .contentType(MediaType.APPLICATION_JSON)
                .content(orderBody(shoe.getId(), 1)))
            .andExpect(status().isCreated())
            .andReturn();
        Number responseOrderId = com.jayway.jsonpath.JsonPath.read(
                created.getResponse().getContentAsString(), "$.id");
        long orderId = responseOrderId.longValue();
        org.junit.jupiter.api.Assertions.assertEquals(1, shoes.findById(shoe.getId()).orElseThrow().getStock());

        mockMvc.perform(put("/api/orders/{id}/cancel", orderId)
                .with(user(customer.getEmail()).roles("CUSTOMER"))
                .with(csrf()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.orderStatus").value("CANCELLED"));
        org.junit.jupiter.api.Assertions.assertEquals(2, shoes.findById(shoe.getId()).orElseThrow().getStock());

        mockMvc.perform(get("/api/orders/{id}", orderId)
                .with(user(anotherCustomer.getEmail()).roles("CUSTOMER")))
            .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/orders/my-orders")
                .with(user(customer.getEmail()).roles("CUSTOMER")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content.length()").value(1))
            .andExpect(jsonPath("$.content[0].orderStatus").value("CANCELLED"));
    }

    @Test
    void orderEndpointsRequireCustomerRole() throws Exception {
        mockMvc.perform(get("/api/orders/my-orders"))
            .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/orders/my-orders").with(user("admin").roles("ADMIN")))
            .andExpect(status().isForbidden());
    }

    @Test
    void adminAnalyticsAggregateRealOrdersAndIncludeZeroRevenueBuckets() throws Exception {
        User customer = createCustomer();
        Shoe shoe = createShoe(new BigDecimal("1200.00"), 2);
        var paidResponse = mockMvc.perform(post("/api/orders")
                .with(user(customer.getEmail()).roles("CUSTOMER"))
                .with(csrf())
                .header("Idempotency-Key", UUID.randomUUID().toString())
                .contentType(MediaType.APPLICATION_JSON)
                .content(orderBody(shoe.getId(), 1)))
            .andExpect(status().isCreated())
            .andReturn();
        Number paidOrderId = com.jayway.jsonpath.JsonPath.read(
                paidResponse.getResponse().getContentAsString(), "$.id");
        CustomerOrder paidOrder = orders.findById(paidOrderId.longValue()).orElseThrow();
        paidOrder.setOrderStatus(OrderStatus.DELIVERED);
        paidOrder.setPaymentStatus(PaymentStatus.PAID);
        orders.saveAndFlush(paidOrder);

        var cancelledResponse = mockMvc.perform(post("/api/orders")
                .with(user(customer.getEmail()).roles("CUSTOMER"))
                .with(csrf())
                .header("Idempotency-Key", UUID.randomUUID().toString())
                .contentType(MediaType.APPLICATION_JSON)
                .content(orderBody(shoe.getId(), 1)))
            .andExpect(status().isCreated())
            .andReturn();
        Number cancelledOrderId = com.jayway.jsonpath.JsonPath.read(
                cancelledResponse.getResponse().getContentAsString(), "$.id");
        mockMvc.perform(put("/api/orders/{id}/cancel", cancelledOrderId.longValue())
                .with(user(customer.getEmail()).roles("CUSTOMER"))
                .with(csrf()))
            .andExpect(status().isOk());

        mockMvc.perform(get("/api/admin/analytics/overview")
                .with(user("operator").roles("ADMIN")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalRevenue").value(1200.00))
            .andExpect(jsonPath("$.grossSales").value(1200.00))
            .andExpect(jsonPath("$.totalOrders").value(2))
            .andExpect(jsonPath("$.cancelledOrders").value(1))
            .andExpect(jsonPath("$.totalUnitsSold").value(1));

        mockMvc.perform(get("/api/admin/analytics/revenue")
                .param("period", "7days")
                .with(user("operator").roles("ADMIN")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(7))
            .andExpect(jsonPath("$[6].revenue").value(1200.00));

        mockMvc.perform(get("/api/admin/analytics/revenue")
                .param("period", "12months")
                .with(user("operator").roles("ADMIN")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(12));

        mockMvc.perform(get("/api/admin/analytics/revenue")
                .param("period", "invalid")
                .with(user("operator").roles("ADMIN")))
            .andExpect(status().isBadRequest());

        mockMvc.perform(get("/api/admin/analytics/recent-orders")
                .with(user("operator").roles("ADMIN")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(2))
            .andExpect(jsonPath("$[0].orderStatus").value("CANCELLED"));

        mockMvc.perform(get("/api/admin/orders")
                .param("page", "0")
                .param("size", "20")
                .with(user("operator").roles("ADMIN")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content.length()").value(2))
            .andExpect(jsonPath("$.content[0].customerEmail").value(customer.getEmail()))
            .andExpect(jsonPath("$.content[0].items[0].productName").value("Order test shoe"));

        mockMvc.perform(get("/api/admin/analytics/best-sellers")
                .param("limit", "5")
                .with(user("operator").roles("ADMIN")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].productName").value("Order test shoe"))
            .andExpect(jsonPath("$[0].quantitySold").value(1));

        mockMvc.perform(get("/api/admin/analytics/category-sales")
                .with(user("operator").roles("ADMIN")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(10))
            .andExpect(jsonPath("$[0].unitsSold").value(1));

        mockMvc.perform(get("/api/admin/analytics/orders-summary")
                .with(user("operator").roles("ADMIN")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.deliveredOrders").value(1))
            .andExpect(jsonPath("$.cancelledOrders").value(1));

        mockMvc.perform(get("/api/admin/analytics/low-stock")
                .with(user("operator").roles("ADMIN")))
            .andExpect(status().isOk())
            .andExpect(content().string(org.hamcrest.Matchers.containsString("Order test shoe")));

        mockMvc.perform(get("/api/admin/analytics/overview")
                .with(user("shopper").roles("CUSTOMER")))
            .andExpect(status().isForbidden());
    }

    @Test
    void adminCanAdvanceOrderStatusAndCancellationRestoresStock() throws Exception {
        User customer = createCustomer();
        Shoe shoe = createShoe(new BigDecimal("25.00"), 2);
        var created = mockMvc.perform(post("/api/orders")
                .with(user(customer.getEmail()).roles("CUSTOMER"))
                .with(csrf())
                .header("Idempotency-Key", UUID.randomUUID().toString())
                .contentType(MediaType.APPLICATION_JSON)
                .content(orderBody(shoe.getId(), 1)))
            .andExpect(status().isCreated())
            .andReturn();
        Number responseOrderId = com.jayway.jsonpath.JsonPath.read(
                created.getResponse().getContentAsString(), "$.id");

        mockMvc.perform(put("/api/admin/orders/{id}/status", responseOrderId.longValue())
                .with(user("operator").roles("ADMIN"))
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"orderStatus\":\"CONFIRMED\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.orderStatus").value("CONFIRMED"));

        mockMvc.perform(put("/api/admin/orders/{id}/status", responseOrderId.longValue())
                .with(user("operator").roles("ADMIN"))
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"orderStatus\":\"CANCELLED\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.orderStatus").value("CANCELLED"));

        org.junit.jupiter.api.Assertions.assertEquals(2, shoes.findById(shoe.getId()).orElseThrow().getStock());
        mockMvc.perform(get("/api/admin/orders").with(user("shopper").roles("CUSTOMER")))
            .andExpect(status().isForbidden());
    }

    private User createCustomer() {
        String email = "order-test-" + UUID.randomUUID() + "@example.test";
        User customer = new User();
        customer.setFullName("Order Test");
        customer.setEmail(email);
        customer.setPassword("not-used-by-mock-authentication");
        customer.setRole("CUSTOMER");
        return users.saveAndFlush(customer);
    }

    private Shoe createShoe(BigDecimal price, int stock) {
        Shoe shoe = new Shoe();
        shoe.setName("Order test shoe");
        shoe.setPrice(price);
        shoe.setStock(stock);
        return shoes.saveAndFlush(shoe);
    }

    private String orderBody(Long productId, int quantity) {
        return """
            {
              "items":[{"productId":%d,"category":"shoes","quantity":%d,"price":0}],
              "paymentMethod":"cod",
              "shippingAddress":"Unit Test Address"
            }
            """.formatted(productId, quantity);
    }
}
