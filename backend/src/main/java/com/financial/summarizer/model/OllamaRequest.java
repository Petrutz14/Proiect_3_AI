package com.financial.summarizer.model;

import com.fasterxml.jackson.annotation.JsonProperty;

public record OllamaRequest(
        String model,
        String prompt,
        boolean stream,
        @JsonProperty("keep_alive") String keepAlive
) {}
