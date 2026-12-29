package com.udyvexa.backend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "watches")
public class Watches extends ProductBase {
    public Watches() {
    }
}
