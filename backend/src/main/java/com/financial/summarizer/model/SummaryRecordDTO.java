package com.financial.summarizer.model;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.LocalDateTime;
import java.util.List;

public record SummaryRecordDTO(
        Long id,
        String fileName,
        LocalDateTime createdAt,
        @JsonProperty("executive_summary") String executiveSummary,
        @JsonProperty("key_metrics") List<String> keyMetrics,
        @JsonProperty("risk_factors") List<String> riskFactors,
        @JsonProperty("actionable_insights") List<String> actionableInsights
) {
    public static SummaryRecordDTO from(SummaryRecord r) {
        return new SummaryRecordDTO(
                r.getId(), r.getFileName(), r.getCreatedAt(),
                r.getExecutiveSummary(), r.getKeyMetrics(),
                r.getRiskFactors(), r.getActionableInsights()
        );
    }
}
