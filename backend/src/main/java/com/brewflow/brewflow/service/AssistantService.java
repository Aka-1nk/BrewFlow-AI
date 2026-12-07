
package com.brewflow.brewflow.service;

import com.brewflow.brewflow.ai.GeminiService;
import com.brewflow.brewflow.entity.Product;
import com.brewflow.brewflow.repository.ProductRepository;
import org.springframework.stereotype.Service;
import com.brewflow.brewflow.dto.InventoryRiskResponse;

import java.util.List;
import java.util.Locale;
import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
public class AssistantService {

    private final GeminiService geminiService;
    private final ProductRepository productRepository;

    public AssistantService(
            GeminiService geminiService,
            ProductRepository productRepository) {
        this.geminiService = geminiService;
        this.productRepository = productRepository;
    }

    public String askQuestion(String question) {

        String normalizedQuestion =
                question.toLowerCase(Locale.ROOT).trim();

        // Handle questions about unavailable sales data.
        if (normalizedQuestion.contains("sales")
                || normalizedQuestion.contains("revenue")) {
            return "Sales data is not currently available in "
                    + "BrewFlow. I can provide inventory quantities "
                    + "and inventory value, but sales tracking has "
                    + "not been implemented yet.";
        }

        // Calculate total inventory units directly from MySQL.
        if (normalizedQuestion.contains("total units")
                || normalizedQuestion.contains("how many units")
                || normalizedQuestion.contains("number of units")) {

            Long totalUnits = productRepository.getTotalUnits();

            return "Your current inventory contains "
                    + totalUnits + " units in total.";
        }

        // Calculate total inventory value.
        if (normalizedQuestion.contains("inventory value")
                || normalizedQuestion.contains("stock value")
                || normalizedQuestion.contains("worth")) {

            return "The total inventory value is "
                    + productRepository.getTotalInventoryValue()
                    + ".";
        }

        // Count low-stock products.
        if (normalizedQuestion.contains("how many")
                && (normalizedQuestion.contains("low stock")
                || normalizedQuestion.contains("restock"))) {

            Long count = productRepository.countLowStockProducts();

            return "There are " + count
                    + " products that currently need restocking.";
        }

        // List low-stock products.
        // List low-stock products.
        if (normalizedQuestion.contains("low stock")
                || normalizedQuestion.contains("which products need restocking")
                || normalizedQuestion.contains("what needs restocking")) {

            List<Product> lowStock =
                    productRepository.findLowStockProducts();

            if (lowStock.isEmpty()) {
                return "All products currently have sufficient "
                        + "stock. No products need restocking.";
            }

            StringBuilder answer = new StringBuilder(
                    "The following products need restocking:\n");

            for (Product product : lowStock) {
                answer.append("- ")
                        .append(product.getName())
                        .append(": ")
                        .append(product.getQuantity())
                        .append(" units available (reorder level: ")
                        .append(product.getReorderLevel())
                        .append(")\n");
            }

            return answer.toString();
        }
        // Handle inventory risk analysis questions.
        if (normalizedQuestion.contains("inventory risk")
                        || normalizedQuestion.contains("stock risk")
                        || normalizedQuestion.contains("risk analysis")
                        || normalizedQuestion.contains("which products are at risk")
                        || normalizedQuestion.contains("products at risk")) {

                return analyzeInventoryRisk();
        }

        // Count product types.
        if (normalizedQuestion.contains("product types")
                || normalizedQuestion.contains("how many products")
                || normalizedQuestion.contains("number of products")) {

            return "Your inventory currently contains "
                    + productRepository.count()
                    + " different product types.";
        }

        // Use Gemini for recommendations and other questions.
        List<Product> products = productRepository.findAll();
        String riskReport = analyzeInventoryRisk();

        StringBuilder inventory = new StringBuilder();

        for (Product product : products) {
            inventory.append("""
                    
                    Product: %s
                    Category: %s
                    Quantity: %d
                    Reorder Level: %d
                    Unit Price: %s
                    """.formatted(
                    product.getName(),
                    product.getCategory(),
                    product.getQuantity(),
                    product.getReorderLevel(),
                    product.getUnitPrice()
            ));
        }

        String prompt = """
                You are BrewFlow AI, an intelligent beverage
                inventory and operations assistant.

                Answer the user's question using the inventory
                information provided below.

                Rules:
                1. Never invent inventory figures.
                2. Use only the supplied inventory information
                   for factual inventory answers.
                3. A product is low-stock when its quantity
                   is less than or equal to its reorder level.
                4. If information is unavailable, say so clearly.
                5. Give clear, concise and useful answers.
                6. You may provide recommendations, but
                   distinguish them from actual inventory facts.
                7. Do not introduce yourself unless asked.
                8. Always use the INVENTORY RISK ANALYSIS when answering
                questions about stock risk or monitoring priorities.
                9. Prioritize products with higher risk classifications:
                CRITICAL, HIGH, MODERATE, then HEALTHY.
                10. When comparing products within the same risk category,
                use their stock ratio (available quantity / reorder level).
                A lower ratio means a smaller relative stock buffer.
                11. Do not classify a product as low-stock unless its
                quantity is less than or equal to its reorder level.
                12. Never contradict the supplied risk classifications.

                CURRENT INVENTORY DATA:
                %s

                INVENTORY RISK ANALYSIS:
                %s

                USER QUESTION:
                %s
                """.formatted(inventory, riskReport, question);

        return geminiService.generateResponse(prompt);
    }
    private String analyzeInventoryRisk() {

    List<Product> products = productRepository.findAll();

    if (products.isEmpty()) {
        return "There are no products available for inventory risk analysis.";
    }

    StringBuilder report = new StringBuilder(
            "Inventory Risk Analysis:\n\n"
    );

    for (Product product : products) {

        int quantity = product.getQuantity();
        int reorderLevel = product.getReorderLevel();

        String risk;

        if (quantity <= reorderLevel) {
            risk = "CRITICAL";
        } else if (reorderLevel > 0 && quantity <= reorderLevel * 2) {
            risk = "HIGH";
        } else if (reorderLevel > 0 && quantity <= reorderLevel * 4) {
            risk = "MODERATE";
        } else {
            risk = "HEALTHY";
        }

                report.append(product.getName())
                .append(" | Available: ")
                .append(quantity)
                .append(" | Reorder Level: ")
                .append(reorderLevel)
                .append(" | Risk: ")
                .append(risk)
                .append("\n");
        }

        return report.toString();
        }
        public List<InventoryRiskResponse> getInventoryRiskReport() {

    List<Product> products = productRepository.findAll();

    return products.stream()
            .map(product -> {

                int quantity = product.getQuantity();
                int reorderLevel = product.getReorderLevel();

                String risk;

                if (quantity <= reorderLevel) {
                    risk = "CRITICAL";
                } else if (reorderLevel > 0 && quantity <= reorderLevel * 2) {
                    risk = "HIGH";
                } else if (reorderLevel > 0 && quantity <= reorderLevel * 4) {
                    risk = "MODERATE";
                } else {
                    risk = "HEALTHY";
                }

                Double stockRatio = reorderLevel > 0
                        ? (double) quantity / reorderLevel
                        : null;

                return new InventoryRiskResponse(
                        product.getId(),
                        product.getName(),
                        quantity,
                        reorderLevel,
                        stockRatio,
                        risk
                );
            })
            .toList();
}
}
