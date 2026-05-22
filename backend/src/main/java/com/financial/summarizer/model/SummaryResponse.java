package com.financial.summarizer.model;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

public record SummaryResponse(
        @JsonProperty("executive_summary") String executiveSummary,
        @JsonProperty("key_metrics") List<String> keyMetrics,
        @JsonProperty("risk_factors") List<String> riskFactors,
        @JsonProperty("actionable_insights") List<String> actionableInsights
) {}
