package com.udyvexa.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.udyvexa.backend.entity.Watches;
import com.udyvexa.backend.repository.WatchesRepository;

@Service
public class WatchesService {

    private final WatchesRepository repository;

    public WatchesService(WatchesRepository repository) {
        this.repository = repository;
    }

    public List<Watches> getAll() {
        return repository.findAll();
    }

    public Watches getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Watches not found"));
    }

    public Watches add(Watches item) {
        return repository.save(item);
    }

    public Watches update(Long id, Watches item) {
        Watches existing = getById(id);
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
