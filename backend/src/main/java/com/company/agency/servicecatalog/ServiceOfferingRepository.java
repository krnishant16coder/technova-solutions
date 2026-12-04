package com.company.agency.servicecatalog;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ServiceOfferingRepository extends JpaRepository<ServiceOffering, UUID> {

    Optional<ServiceOffering> findBySlug(String slug);

    Optional<ServiceOffering> findBySlugAndPublishedTrue(String slug);

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, UUID id);

    List<ServiceOffering> findByPublishedTrueOrderByDisplayOrderAscTitleAsc();

    List<ServiceOffering> findAllByOrderByDisplayOrderAscTitleAsc();

    List<ServiceOffering> findByIdIn(List<UUID> ids);

    long countByPublishedTrue();
}
