package com.financial.summarizer.controller;

import com.financial.summarizer.model.SummaryRecordDTO;
import com.financial.summarizer.service.PdfExtractorService;
import com.financial.summarizer.service.SummarizerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.Objects;

@RestController
@RequestMapping("/api")
public class SummarizerController {

    private final PdfExtractorService pdfExtractorService;
    private final SummarizerService summarizerService;

    public SummarizerController(PdfExtractorService pdfExtractorService,
                                SummarizerService summarizerService) {
        this.pdfExtractorService = pdfExtractorService;
        this.summarizerService = summarizerService;
    }

    @PostMapping("/summarize")
    public ResponseEntity<?> summarize(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "No file provided"));
        }
        String contentType = file.getContentType();
        if (contentType == null || !contentType.equals("application/pdf")) {
            return ResponseEntity.badRequest().body(Map.of("error", "Only PDF files are supported"));
        }
        try {
            String text = pdfExtractorService.extractText(file);
            if (text.isBlank()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Could not extract text from the PDF. The file may be scanned or image-based."));
            }
            String fileName = Objects.requireNonNullElse(file.getOriginalFilename(), "unknown.pdf");
            SummaryRecordDTO dto = summarizerService.summarize(text, fileName);
            return ResponseEntity.ok(dto);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/summaries")
    public ResponseEntity<List<SummaryRecordDTO>> getHistory() {
        return ResponseEntity.ok(summarizerService.getHistory());
    }
}
