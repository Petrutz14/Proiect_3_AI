package com.financial.summarizer.repository;

import com.financial.summarizer.model.SummaryRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SummaryRepository extends JpaRepository<SummaryRecord, Long> {
    List<SummaryRecord> findAllByOrderByCreatedAtDesc();
}
