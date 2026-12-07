
package com.brewflow.brewflow.controller;

import com.brewflow.brewflow.dto.ChatRequest;
import com.brewflow.brewflow.dto.ChatResponse;
import com.brewflow.brewflow.service.AssistantService;
import com.brewflow.brewflow.dto.InventoryRiskResponse;

import java.util.List;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/assistant")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://localhost:8081"
})
public class AssistantController {

    private final AssistantService assistantService;

    public AssistantController(AssistantService assistantService) {
        this.assistantService = assistantService;
    }

    @PostMapping("/chat")
    public ChatResponse chat(
            @Valid @RequestBody ChatRequest request) {

        String answer = assistantService.askQuestion(
                request.question());

        return new ChatResponse(answer);
    }
    @GetMapping("/risk-analysis")
    public List<InventoryRiskResponse> getInventoryRiskReport() {
        return assistantService.getInventoryRiskReport();
    }
}
