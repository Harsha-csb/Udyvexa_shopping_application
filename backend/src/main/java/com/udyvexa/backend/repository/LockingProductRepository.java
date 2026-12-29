package com.udyvexa.backend.repository;

import java.util.Optional;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.NoRepositoryBean;
import org.springframework.data.repository.query.Param;

import com.udyvexa.backend.entity.ProductBase;

import jakarta.persistence.LockModeType;

@NoRepositoryBean
public interface LockingProductRepository<T extends ProductBase> extends JpaRepository<T, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select product from #{#entityName} product where product.id = :productId")
    Optional<T> findByIdForUpdate(@Param("productId") Long productId);

    List<T> findByStockLessThanEqual(Integer stock);
}
