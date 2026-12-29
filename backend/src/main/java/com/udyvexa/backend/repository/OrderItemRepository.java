package com.udyvexa.backend.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.udyvexa.backend.entity.OrderItem;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    List<OrderItem> findByOrder_IdIn(Collection<Long> orderIds);

    List<OrderItem> findByOrder_Id(Long orderId);
}
