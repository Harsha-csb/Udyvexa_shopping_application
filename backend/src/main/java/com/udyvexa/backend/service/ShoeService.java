package com.udyvexa.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.udyvexa.backend.entity.Shoe;
import com.udyvexa.backend.repository.ShoeRepository;

@Service
public class ShoeService {

    private final ShoeRepository shoeRepository;

    public ShoeService(ShoeRepository shoeRepository) {
        this.shoeRepository = shoeRepository;
    }

    public List<Shoe> getAllShoes() {
        return shoeRepository.findAll();
    }

    public Shoe getShoeById(Long id) {
        return shoeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Shoe not found"));
    }

    public Shoe addShoe(Shoe shoe) {
        return shoeRepository.save(shoe);
    }

    public Shoe updateShoe(Long id, Shoe updatedShoe) {
        Shoe existingShoe = getShoeById(id);

        existingShoe.setName(updatedShoe.getName());
        existingShoe.setDescription(updatedShoe.getDescription());
        existingShoe.setPrice(updatedShoe.getPrice());
        existingShoe.setImageUrl(updatedShoe.getImageUrl());
        existingShoe.setStock(updatedShoe.getStock());

        return shoeRepository.save(existingShoe);
    }

    public void deleteShoe(Long id) {
        shoeRepository.delete(getShoeById(id));
    }
}