package com.udyvexa.backend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "accessories")
public class Accessories extends ProductBase {
    public Accessories() {
    }
}
