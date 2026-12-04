package com.company.agency.inquiry;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface InquiryRepository extends JpaRepository<Inquiry, UUID>, JpaSpecificationExecutor<Inquiry> {

    Optional<Inquiry> findByReference(String reference);

    long countByStatus(InquiryStatus status);

    long countByCreatedAtAfter(Instant instant);

    List<Inquiry> findTop5ByOrderByCreatedAtDesc();

    @Query("select i.status, count(i) from Inquiry i group by i.status")
    List<Object[]> countGroupedByStatus();
}
