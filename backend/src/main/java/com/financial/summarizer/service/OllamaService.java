package com.financial.summarizer.service;

import com.financial.summarizer.model.OllamaRequest;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class OllamaService {

    private final RestClient restClient;
    private final String baseUrl;
    private final String model;
    private final String keepAlive;

    public OllamaService(RestClient restClient,
                         @Value("${ollama.base-url}") String baseUrl,
                         @Value("${ollama.model}") String model,
                         @Value("${ollama.keep-alive:5m}") String keepAlive) {
        this.restClient = restClient;
        this.baseUrl = baseUrl;
        this.model = model;
        this.keepAlive = keepAlive;
    }

    public String generate(String prompt) {
        OllamaRequest request = new OllamaRequest(model, prompt, false, keepAlive);

        JsonNode response = restClient.post()
                .uri(baseUrl + "/api/generate")
                .contentType(MediaType.APPLICATION_JSON)
                .body(request)
                .retrieve()
                .body(JsonNode.class);

        if (response == null || !response.has("response")) {
            throw new RuntimeException("Invalid response from Ollama");
        }
        return response.get("response").asText();
    }
}
