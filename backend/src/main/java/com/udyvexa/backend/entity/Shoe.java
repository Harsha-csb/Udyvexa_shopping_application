package com.udyvexa.backend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "shoes")
public class Shoe extends ProductBase {
    public Shoe() {
    }
}
