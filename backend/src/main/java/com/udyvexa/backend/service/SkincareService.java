package com.udyvexa.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.udyvexa.backend.entity.Skincare;
import com.udyvexa.backend.repository.SkincareRepository;

@Service
public class SkincareService {

    private final SkincareRepository repository;

    public SkincareService(SkincareRepository repository) {
        this.repository = repository;
    }

    public List<Skincare> getAll() {
        return repository.findAll();
    }

    public Skincare getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Skincare not found"));
    }

    public Skincare add(Skincare item) {
        return repository.save(item);
    }

    public Skincare update(Long id, Skincare item) {
        Skincare existing = getById(id);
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
