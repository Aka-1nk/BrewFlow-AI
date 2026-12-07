package com.brewflow.brewflow.service;

import com.brewflow.brewflow.dto.CategoryInventory;
import com.brewflow.brewflow.dto.InventorySummary;
import com.brewflow.brewflow.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AnalyticsService {

    private final ProductRepository productRepository;

    public AnalyticsService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public InventorySummary getInventorySummary() {

        return new InventorySummary(
                productRepository.count(),
                productRepository.getTotalUnits(),
                productRepository.countLowStockProducts(),
                productRepository.getTotalInventoryValue()
        );
    }

    public List<CategoryInventory> getCategoryInventory() {
        return productRepository.getCategoryInventory();
    }
}