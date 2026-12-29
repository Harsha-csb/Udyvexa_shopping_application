package com.udyvexa.backend;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.udyvexa.backend.entity.User;
import com.udyvexa.backend.repository.UserRepository;

@SpringBootTest
@AutoConfigureMockMvc
class AdminAuthorizationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository users;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Test
    void adminEndpointsRejectAnonymousAndCustomerUsers() throws Exception {
        mockMvc.perform(get("/api/admin/dashboard"))
            .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/admin/dashboard").with(user("shopper").roles("CUSTOMER")))
            .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/dashboard").with(user("operator").roles("ADMIN")))
            .andExpect(status().isOk());
    }

    @Test
    void currentUserReportsWhenThereIsNoSession() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
            .andExpect(status().isOk())
            .andExpect(content().json("{\"authenticated\":false}"));
    }

    @Test
    void productWritesRejectCustomerUsers() throws Exception {
        mockMvc.perform(post("/api/products/shoes")
                .with(user("shopper").roles("CUSTOMER"))
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"name":"Unauthorized write","price":25,"stock":1}
                    """))
            .andExpect(status().isForbidden());
    }

    @Test
    @Transactional
    void adminCanCreateProductsWithArrivalAndOfferMetadata() throws Exception {
        mockMvc.perform(post("/api/products/shoes")
                .with(user("operator").roles("ADMIN"))
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "name":"Tagged Test Sneaker",
                      "price":109.50,
                      "originalPrice":139.00,
                      "isNew":true,
                      "stock":4
                    }
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.originalPrice").value(139.00))
            .andExpect(jsonPath("$.isNew").value(true));

        mockMvc.perform(post("/api/products/shoes")
                .with(user("operator").roles("ADMIN"))
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "name":"Invalid Offer Sneaker",
                      "price":109.50,
                      "originalPrice":99.00,
                      "stock":4
                    }
                    """))
            .andExpect(status().isBadRequest());
    }

    @Test
    @Transactional
    void publicRegistrationIgnoresARequestedAdminRole() throws Exception {
        String email = "registration-test-" + java.util.UUID.randomUUID() + "@example.test";

        mockMvc.perform(post("/api/auth/register")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "fullName":"Registration Test",
                      "email":"%s",
                      "password":"test-password-123",
                      "role":"ADMIN"
                    }
                    """.formatted(email)))
            .andExpect(status().isCreated())
            .andExpect(content().json("{\"role\":\"CUSTOMER\"}"));
    }

    @Test
    @Transactional
    void logoutInvalidatesTheAuthenticatedSession() throws Exception {
        String email = "logout-test-" + java.util.UUID.randomUUID() + "@example.test";
        User customer = new User();
        customer.setFullName("Logout Test");
        customer.setEmail(email);
        customer.setPassword(passwordEncoder.encode("test-password-123"));
        customer.setRole("CUSTOMER");
        users.saveAndFlush(customer);

        var loginResult = mockMvc.perform(post("/api/auth/login")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"email":"%s","password":"test-password-123"}
                    """.formatted(email)))
            .andExpect(status().isOk())
            .andReturn();

        MockHttpSession session = (MockHttpSession) loginResult.getRequest().getSession(false);
        mockMvc.perform(get("/api/auth/me").session(session))
            .andExpect(status().isOk())
            .andExpect(content().json("{\"role\":\"CUSTOMER\",\"authenticated\":true}"));

        mockMvc.perform(post("/api/auth/logout").session(session).with(csrf()))
            .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/auth/me"))
            .andExpect(status().isOk())
            .andExpect(content().json("{\"authenticated\":false}"));
    }
}
