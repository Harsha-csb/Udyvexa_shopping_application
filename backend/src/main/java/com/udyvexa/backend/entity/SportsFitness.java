package com.udyvexa.backend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "sports_fitness")
public class SportsFitness extends ProductBase {
    public SportsFitness() {
    }
}
