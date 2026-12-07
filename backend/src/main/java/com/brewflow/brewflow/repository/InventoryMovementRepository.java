package com.brewflow.brewflow.repository;

import com.brewflow.brewflow.entity.InventoryMovement;
import com.brewflow.brewflow.entity.MovementType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface InventoryMovementRepository
        extends JpaRepository<InventoryMovement, Long> {

    boolean existsByProductId(Long productId);

    List<InventoryMovement> findAllByOrderByCreatedAtDesc();

    List<InventoryMovement>
        findByProductIdOrderByCreatedAtDesc(Long productId);

    List<InventoryMovement>
        findTop10ByOrderByCreatedAtDesc();

    @Query("""
        SELECT COALESCE(SUM(m.quantity), 0)
        FROM InventoryMovement m
        WHERE m.movementType = :type
        """)
    Long getTotalQuantityByType(
            @Param("type") MovementType type);
        @Query(value = """
        SELECT
            DATE(created_at) AS movementDate,
            SUM(CASE WHEN movement_type = 'STOCK_IN'
                THEN quantity ELSE 0 END) AS stockIn,
            SUM(CASE WHEN movement_type = 'STOCK_OUT'
                THEN quantity ELSE 0 END) AS stockOut
        FROM inventory_movements
        GROUP BY DATE(created_at)
        ORDER BY movementDate
        """, nativeQuery = true)
    List<Object[]> getDailyMovementAnalytics();
}