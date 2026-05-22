package com.financial.summarizer.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.financial.summarizer.model.SummaryRecord;
import com.financial.summarizer.model.SummaryRecordDTO;
import com.financial.summarizer.model.SummaryResponse;
import com.financial.summarizer.repository.SummaryRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class SummarizerService {

    private static final int SINGLE_PASS_LIMIT = 12_000;
    private static final int CHUNK_SIZE = 4_000;
    private static final int CHUNK_OVERLAP = 200;

    private final OllamaService ollamaService;
    private final ObjectMapper objectMapper;
    private final SummaryRepository summaryRepository;

    public SummarizerService(OllamaService ollamaService,
                             ObjectMapper objectMapper,
                             SummaryRepository summaryRepository) {
        this.ollamaService = ollamaService;
        this.objectMapper = objectMapper;
        this.summaryRepository = summaryRepository;
    }

    public SummaryRecordDTO summarize(String text, String fileName) throws Exception {
        String contextText = text.length() <= SINGLE_PASS_LIMIT ? text : mapReduce(text);

        String rawJson = ollamaService.generate(buildFinalPrompt(contextText));
        String cleaned = extractJson(rawJson);
        SummaryResponse response = objectMapper.readValue(cleaned, SummaryResponse.class);

        SummaryRecord record = new SummaryRecord(
                fileName,
                LocalDateTime.now(),
                response.executiveSummary(),
                response.keyMetrics(),
                response.riskFactors(),
                response.actionableInsights()
        );

        return SummaryRecordDTO.from(summaryRepository.save(record));
    }

    public List<SummaryRecordDTO> getHistory() {
        return summaryRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(SummaryRecordDTO::from)
                .toList();
    }

    private String mapReduce(String text) {
        List<String> chunks = splitIntoChunks(text);
        List<String> miniSummaries = new ArrayList<>();
        for (String chunk : chunks) {
            miniSummaries.add(ollamaService.generate(buildChunkPrompt(chunk)).trim());
        }
        return String.join("\n\n---\n\n", miniSummaries);
    }

    private List<String> splitIntoChunks(String text) {
        List<String> chunks = new ArrayList<>();
        int start = 0;
        while (start < text.length()) {
            int end = Math.min(start + CHUNK_SIZE, text.length());
            chunks.add(text.substring(start, end));
            start += CHUNK_SIZE - CHUNK_OVERLAP;
        }
        return chunks;
    }

    private String buildChunkPrompt(String chunk) {
        return """
                You are a financial analyst. Summarize the key financial information from this excerpt in 3-5 concise sentences. \
                Focus on numbers, metrics, risks, and strategic points.

                Excerpt:
                """ + chunk;
    }

    private String buildFinalPrompt(String context) {
        return """
                You are a senior financial analyst. Based on the financial document content below, \
                return ONLY a valid JSON object with exactly these fields — no markdown, no explanation, just the raw JSON:
                {
                  "executive_summary": "<2-3 sentence overview of financial health>",
                  "key_metrics": ["<metric with value>", ...],
                  "risk_factors": ["<risk>", ...],
                  "actionable_insights": ["<insight>", ...]
                }

                Document content:
                """ + context;
    }

    private String extractJson(String raw) {
        int start = raw.indexOf('{');
        int end = raw.lastIndexOf('}');
        if (start == -1 || end == -1 || end < start) {
            throw new RuntimeException("Model did not return valid JSON. Raw output: " + raw);
        }
        return raw.substring(start, end + 1);
    }
}
