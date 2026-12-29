package com.udyvexa.backend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "skincare")
public class Skincare extends ProductBase {
    public Skincare() {
    }
}
