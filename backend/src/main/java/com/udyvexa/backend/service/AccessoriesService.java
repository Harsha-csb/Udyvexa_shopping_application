package com.udyvexa.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.udyvexa.backend.entity.Accessories;
import com.udyvexa.backend.repository.AccessoriesRepository;

@Service
public class AccessoriesService {

    private final AccessoriesRepository repository;

    public AccessoriesService(AccessoriesRepository repository) {
        this.repository = repository;
    }

    public List<Accessories> getAll() {
        return repository.findAll();
    }

    public Accessories getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Accessories not found"));
    }

    public Accessories add(Accessories item) {
        return repository.save(item);
    }

    public Accessories update(Long id, Accessories item) {
        Accessories existing = getById(id);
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
