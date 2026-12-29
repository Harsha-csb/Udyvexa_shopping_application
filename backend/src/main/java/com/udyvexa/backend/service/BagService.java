package com.udyvexa.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.udyvexa.backend.entity.Bag;
import com.udyvexa.backend.repository.BagRepository;

@Service
public class BagService {

    private final BagRepository repository;

    public BagService(BagRepository repository) {
        this.repository = repository;
    }

    public List<Bag> getAll() {
        return repository.findAll();
    }

    public Bag getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bag not found"));
    }

    public Bag add(Bag item) {
        return repository.save(item);
    }

    public Bag update(Long id, Bag item) {
        Bag existing = getById(id);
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
