package com.udyvexa.backend.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.udyvexa.backend.entity.ProductBase;
import com.udyvexa.backend.service.ProductCatalogService;

@RestController
@RequestMapping("/api/products")
public class ProductController {
    private final ProductCatalogService catalog;

    public ProductController(ProductCatalogService catalog) {
        this.catalog = catalog;
    }

    @GetMapping("/{category}")
    public List<ProductBase> getAll(@PathVariable String category) {
        return catalog.findAll(category);
    }

    @GetMapping("/{category}/{id}")
    public ProductBase getById(@PathVariable String category, @PathVariable Long id) {
        return catalog.findById(category, id);
    }

    @PostMapping("/{category}")
    public ResponseEntity<ProductBase> create(
            @PathVariable String category, @RequestBody Map<String, Object> payload) {
        return ResponseEntity.status(HttpStatus.CREATED).body(catalog.create(category, payload));
    }

    @PutMapping("/{category}/{id}")
    public ProductBase update(
            @PathVariable String category, @PathVariable Long id,
            @RequestBody Map<String, Object> payload) {
        return catalog.update(category, id, payload);
    }

    @DeleteMapping("/{category}/{id}")
    public ResponseEntity<Void> delete(@PathVariable String category, @PathVariable Long id) {
        catalog.delete(category, id);
        return ResponseEntity.noContent().build();
    }
}
