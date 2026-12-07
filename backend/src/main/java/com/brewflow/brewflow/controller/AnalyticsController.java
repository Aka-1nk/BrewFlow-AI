package com.brewflow.brewflow.controller;

import com.brewflow.brewflow.dto.CategoryInventory;
import com.brewflow.brewflow.dto.InventorySummary;
import com.brewflow.brewflow.service.AnalyticsService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/analytics")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://localhost:8081"
})
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/summary")
    public InventorySummary getInventorySummary() {
        return analyticsService.getInventorySummary();
    }

    @GetMapping("/categories")
    public List<CategoryInventory> getCategoryInventory() {
        return analyticsService.getCategoryInventory();
    }
}