
package com.brewflow.brewflow.repository;

import com.brewflow.brewflow.dto.CategoryInventory;
import com.brewflow.brewflow.entity.Product;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> { 
    boolean existsByNameIgnoreCaseAndCategoryIgnoreCase(
        String name,
        String category
    );

    boolean existsByNameIgnoreCaseAndCategoryIgnoreCaseAndIdNot(
        String name,
        String category,
        Long id
    );
    @Query("SELECT p FROM Product p WHERE p.quantity <= p.reorderLevel")
    List<Product> findLowStockProducts();

    @Query("SELECT COALESCE(SUM(p.quantity), 0) FROM Product p")
    Long getTotalUnits();

    @Query("SELECT COUNT(p) FROM Product p WHERE p.quantity <= p.reorderLevel")
    Long countLowStockProducts();

    @Query("SELECT COALESCE(SUM(p.unitPrice * p.quantity), 0) FROM Product p")
    BigDecimal getTotalInventoryValue();

    @Query("""
        SELECT new com.brewflow.brewflow.dto.CategoryInventory(
            p.category,
            SUM(p.quantity),
            COUNT(p),
            SUM(p.unitPrice * p.quantity)
        )
        FROM Product p
        GROUP BY p.category
        """)
    List<CategoryInventory> getCategoryInventory();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Product p WHERE p.id = :id")
    Optional<Product> findByIdForUpdate(@Param("id") Long id);
}
