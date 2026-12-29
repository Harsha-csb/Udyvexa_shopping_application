package com.udyvexa.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.udyvexa.backend.entity.BeautyProduct;
import com.udyvexa.backend.repository.BeautyProductRepository;

@Service
public class BeautyProductService {

    private final BeautyProductRepository repository;

    public BeautyProductService(BeautyProductRepository repository) {
        this.repository = repository;
    }

    public List<BeautyProduct> getAll() {
        return repository.findAll();
    }

    public BeautyProduct getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("BeautyProduct not found"));
    }

    public BeautyProduct add(BeautyProduct item) {
        return repository.save(item);
    }

    public BeautyProduct update(Long id, BeautyProduct item) {
        BeautyProduct existing = getById(id);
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
