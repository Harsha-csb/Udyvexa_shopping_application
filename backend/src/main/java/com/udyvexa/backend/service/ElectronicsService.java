package com.udyvexa.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.udyvexa.backend.entity.Electronics;
import com.udyvexa.backend.repository.ElectronicsRepository;

@Service
public class ElectronicsService {

    private final ElectronicsRepository repository;

    public ElectronicsService(ElectronicsRepository repository) {
        this.repository = repository;
    }

    public List<Electronics> getAll() {
        return repository.findAll();
    }

    public Electronics getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Electronics not found"));
    }

    public Electronics add(Electronics item) {
        return repository.save(item);
    }

    public Electronics update(Long id, Electronics item) {
        Electronics existing = getById(id);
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
