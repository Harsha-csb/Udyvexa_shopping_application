package com.udyvexa.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.udyvexa.backend.entity.Clothes;
import com.udyvexa.backend.repository.ClothesRepository;

@Service
public class ClothesService {

    private final ClothesRepository repository;

    public ClothesService(ClothesRepository repository) {
        this.repository = repository;
    }

    public List<Clothes> getAll() {
        return repository.findAll();
    }

    public Clothes getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Clothes not found"));
    }

    public Clothes add(Clothes item) {
        return repository.save(item);
    }

    public Clothes update(Long id, Clothes item) {
        Clothes existing = getById(id);
        existing.setName(item.getName());
        existing.setDescription(item.getDescription());
        existing.setPrice(item.getPrice());
        existing.setImageUrl(item.getImageUrl());
        existing.setStock(item.getStock());
        return repository.save(existing);
    }

    public void delete(Long id) {
        repository.delete(getById(id));
    }
}
