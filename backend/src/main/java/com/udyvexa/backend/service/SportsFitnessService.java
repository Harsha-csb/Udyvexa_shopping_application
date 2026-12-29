package com.udyvexa.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.udyvexa.backend.entity.SportsFitness;
import com.udyvexa.backend.repository.SportsFitnessRepository;

@Service
public class SportsFitnessService {

    private final SportsFitnessRepository repository;

    public SportsFitnessService(SportsFitnessRepository repository) {
        this.repository = repository;
    }

    public List<SportsFitness> getAll() {
        return repository.findAll();
    }

    public SportsFitness getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("SportsFitness not found"));
    }

    public SportsFitness add(SportsFitness item) {
        return repository.save(item);
    }

    public SportsFitness update(Long id, SportsFitness item) {
        SportsFitness existing = getById(id);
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
