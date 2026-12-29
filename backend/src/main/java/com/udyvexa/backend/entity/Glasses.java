package com.udyvexa.backend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "glasses")
public class Glasses extends ProductBase {
    public Glasses() {
    }
}
