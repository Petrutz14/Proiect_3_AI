package com.financial.summarizer.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "summaries")
public class SummaryRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fileName;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @Column(columnDefinition = "TEXT")
    private String executiveSummary;

    @Column(columnDefinition = "TEXT")
    @Convert(converter = StringListConverter.class)
    private List<String> keyMetrics;

    @Column(columnDefinition = "TEXT")
    @Convert(converter = StringListConverter.class)
    private List<String> riskFactors;

    @Column(columnDefinition = "TEXT")
    @Convert(converter = StringListConverter.class)
    private List<String> actionableInsights;

    public SummaryRecord() {}

    public SummaryRecord(String fileName, LocalDateTime createdAt,
                         String executiveSummary, List<String> keyMetrics,
                         List<String> riskFactors, List<String> actionableInsights) {
        this.fileName = fileName;
        this.createdAt = createdAt;
        this.executiveSummary = executiveSummary;
        this.keyMetrics = keyMetrics;
        this.riskFactors = riskFactors;
        this.actionableInsights = actionableInsights;
    }

    public Long getId() { return id; }
    public String getFileName() { return fileName; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public String getExecutiveSummary() { return executiveSummary; }
    public List<String> getKeyMetrics() { return keyMetrics; }
    public List<String> getRiskFactors() { return riskFactors; }
    public List<String> getActionableInsights() { return actionableInsights; }
}
