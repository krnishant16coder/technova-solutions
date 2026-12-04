package com.company.agency.testimonial;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface TestimonialRepository extends JpaRepository<Testimonial, UUID> {

    List<Testimonial> findByPublishedTrueOrderByDisplayOrderAscCreatedAtDesc();

    List<Testimonial> findAllByOrderByDisplayOrderAscCreatedAtDesc();

    long countByPublishedTrue();
}
