
package com.udyvexa.backend.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import tools.jackson.databind.ObjectMapper;

import com.udyvexa.backend.entity.*;
import com.udyvexa.backend.repository.*;

@Service
public class ProductCatalogService {

    public static final List<CategoryDefinition> CATEGORIES = List.of(
        new CategoryDefinition("shoes", "Shoes"),
        new CategoryDefinition("clothes", "Clothes"),
        new CategoryDefinition("glasses", "Glasses"),
        new CategoryDefinition("skincare", "Skincare"),
        new CategoryDefinition("watches", "Watches"),
        new CategoryDefinition("accessories", "Accessories"),
        new CategoryDefinition("beauty", "Beauty Products"),
        new CategoryDefinition("electronics", "Electronics"),
        new CategoryDefinition("bags", "Bags"),
        new CategoryDefinition("sports", "Sports & Fitness")
    );

    private final ShoeRepository shoes;
    private final ClothesRepository clothes;
    private final GlassesRepository glasses;
    private final SkincareRepository skincare;
    private final WatchesRepository watches;
    private final AccessoriesRepository accessories;
    private final BeautyProductRepository beauty;
    private final ElectronicsRepository electronics;
    private final BagRepository bags;
    private final SportsFitnessRepository sports;
    private final ObjectMapper mapper;

    public ProductCatalogService(
            ShoeRepository shoes,
            ClothesRepository clothes,
            GlassesRepository glasses,
            SkincareRepository skincare,
            WatchesRepository watches,
            AccessoriesRepository accessories,
            BeautyProductRepository beauty,
            ElectronicsRepository electronics,
            BagRepository bags,
            SportsFitnessRepository sports,
            ObjectMapper mapper) {

        this.shoes = shoes;
        this.clothes = clothes;
        this.glasses = glasses;
        this.skincare = skincare;
        this.watches = watches;
        this.accessories = accessories;
        this.beauty = beauty;
        this.electronics = electronics;
        this.bags = bags;
        this.sports = sports;
        this.mapper = mapper;
    }

    private String normalize(String category) {
        return category == null ? "" :
                category.trim().toLowerCase(Locale.ROOT)
                .replace('-', '_')
                .replace(' ', '_');
    }

    @SuppressWarnings("rawtypes")
    private JpaRepository repository(String category) {

        return switch (normalize(category)) {
            case "shoe", "shoes" -> shoes;
            case "clothes", "clothing" -> clothes;
            case "glasses", "eyewear" -> glasses;
            case "skincare", "skin_care" -> skincare;
            case "watch", "watches" -> watches;
            case "accessory", "accessories" -> accessories;
            case "beauty", "beauty_products" -> beauty;
            case "electronics", "electronic" -> electronics;
            case "bag", "bags" -> bags;
            case "sports", "sports_fitness", "fitness" -> sports;

            default -> throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Unknown product category: " + category);
        };
    }

    private Class<? extends ProductBase> entityClass(String category) {

        return switch (normalize(category)) {
            case "shoe", "shoes" -> Shoe.class;
            case "clothes", "clothing" -> Clothes.class;
            case "glasses", "eyewear" -> Glasses.class;
            case "skincare", "skin_care" -> Skincare.class;
            case "watch", "watches" -> Watches.class;
            case "accessory", "accessories" -> Accessories.class;
            case "beauty", "beauty_products" -> BeautyProduct.class;
            case "electronics", "electronic" -> Electronics.class;
            case "bag", "bags" -> Bag.class;
            case "sports", "sports_fitness", "fitness" -> SportsFitness.class;

            default -> throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Unknown product category: " + category);
        };
    }

    @SuppressWarnings("unchecked")
    public List<ProductBase> findAll(String category) {
        return (List<ProductBase>) repository(category).findAll();
    }

    public long countAllProducts() {
        return CATEGORIES.stream().mapToLong(category -> repository(category.key()).count()).sum();
    }

    @SuppressWarnings("unchecked")
    public List<InventoryProduct> findLowStockProducts() {
        List<InventoryProduct> lowStock = new java.util.ArrayList<>();
        for (CategoryDefinition category : CATEGORIES) {
            List<ProductBase> products = (List<ProductBase>) ((LockingProductRepository<?>)
                    repository(category.key())).findByStockLessThanEqual(5);
            for (ProductBase product : products) {
                lowStock.add(new InventoryProduct(
                        product.getId(),
                        product.getName(),
                        category.key(),
                        category.label(),
                        product.getPrice(),
                        product.getStock() == null ? 0 : product.getStock(),
                        product.getImageUrl()));
            }
        }
        return lowStock;
    }

    public String categoryLabel(String category) {
        String key = canonicalCategory(category);
        return CATEGORIES.stream()
                .filter(definition -> definition.key().equals(key))
                .map(CategoryDefinition::label)
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Unknown product category"));
    }

    public record CategoryDefinition(String key, String label) {}

    public record InventoryProduct(
            Long id,
            String name,
            String category,
            String categoryName,
            BigDecimal price,
            Integer stock,
            String image) {}

public ProductBase findById(String category, Long id) {

    java.util.Optional<?> result =
            repository(category).findById(id);

    if (result.isEmpty()) {
        throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Product not found"
        );
    }

    return (ProductBase) result.get();
}

    public ProductBase findByIdForUpdate(String category, Long id) {
        Optional<ProductBase> result = findByIdForUpdateIfPresent(category, id);

        if (result.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found");
        }

        return result.get();
    }

    public Optional<ProductBase> findByIdForUpdateIfPresent(String category, Long id) {
        return ((LockingProductRepository<?>) repository(category))
                .findByIdForUpdate(id)
                .map(ProductBase.class::cast);
    }

    public String canonicalCategory(String category) {
        return switch (normalize(category)) {
            case "shoe", "shoes" -> "shoes";
            case "clothes", "clothing" -> "clothes";
            case "glasses", "eyewear" -> "glasses";
            case "skincare", "skin_care" -> "skincare";
            case "watch", "watches" -> "watches";
            case "accessory", "accessories" -> "accessories";
            case "beauty", "beauty_products" -> "beauty";
            case "electronics", "electronic" -> "electronics";
            case "bag", "bags" -> "bags";
            case "sports", "sports_fitness", "fitness" -> "sports";
            default -> throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Unknown product category: " + category);
        };
    }


    public ProductBase create(
            String category,
            Map<String, Object> payload) {

        ProductBase product =
                mapper.convertValue(payload, entityClass(category));

        validate(product);
        product.setId(null);

        return (ProductBase) repository(category).save(product);
    }

    public ProductBase update(
            String category,
            Long id,
            Map<String, Object> payload) {

        ProductBase existing = findById(category, id);

        ProductBase incoming =
                mapper.convertValue(payload, entityClass(category));

        if (incoming.getName() != null) {
            existing.setName(incoming.getName());
        }

        if (incoming.getDescription() != null) {
            existing.setDescription(incoming.getDescription());
        }

        if (incoming.getPrice() != null) {
            existing.setPrice(incoming.getPrice());
        }

        if (payload.containsKey("originalPrice")) {
            existing.setOriginalPrice(incoming.getOriginalPrice());
        }

        if (payload.containsKey("isNew")) {
            existing.setIsNew(incoming.getIsNew());
        }

        if (incoming.getImageUrl() != null) {
            existing.setImageUrl(incoming.getImageUrl());
        }

        if (incoming.getStock() != null) {
            existing.setStock(incoming.getStock());
        }

        validate(existing);

        return (ProductBase) repository(category).save(existing);
    }

    public void delete(String category, Long id) {

        ProductBase existing = findById(category, id);
        repository(category).delete(existing);
    }

    private void validate(ProductBase product) {

        if (product.getName() == null ||
                product.getName().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Product name is required");
        }

        if (product.getPrice() == null ||
                product.getPrice().compareTo(BigDecimal.ZERO) < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A valid non-negative price is required");
        }

        if (product.getOriginalPrice() != null &&
                product.getOriginalPrice().compareTo(product.getPrice()) <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Original price must be greater than the current price");
        }

        if (product.getStock() != null &&
                product.getStock() < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Stock cannot be negative");
        }
    }
}
