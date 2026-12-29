package com.udyvexa.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.udyvexa.backend.entity.Glasses;
import com.udyvexa.backend.repository.GlassesRepository;

@Service
public class GlassesService {

    private final GlassesRepository repository;

    public GlassesService(GlassesRepository repository) {
        this.repository = repository;
    }

    public List<Glasses> getAll() {
        return repository.findAll();
    }

    public Glasses getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Glasses not found"));
    }

    public Glasses add(Glasses item) {
        return repository.save(item);
    }

    public Glasses update(Long id, Glasses item) {
        Glasses existing = getById(id);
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
