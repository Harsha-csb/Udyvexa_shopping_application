package com.udyvexa.backend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "electronics")
public class Electronics extends ProductBase {
    public Electronics() {
    }
}
