package com.udyvexa.backend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "beauty_products")
public class BeautyProduct extends ProductBase {
    public BeautyProduct() {
    }
}
