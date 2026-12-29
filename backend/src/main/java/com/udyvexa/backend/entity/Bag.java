package com.udyvexa.backend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "bags")
public class Bag extends ProductBase {
    public Bag() {
    }
}
