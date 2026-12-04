package com.company.agency.portfolio;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProjectRepository extends JpaRepository<Project, UUID>, JpaSpecificationExecutor<Project> {

    Optional<Project> findBySlug(String slug);

    Optional<Project> findBySlugAndPublishedTrue(String slug);

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, UUID id);

    Page<Project> findByPublishedTrue(Pageable pageable);

    Page<Project> findByPublishedTrueAndCategoryIgnoreCase(String category, Pageable pageable);

    List<Project> findByPublishedTrueAndFeaturedTrueOrderByDisplayOrderAsc(Pageable pageable);

    List<Project> findTop3ByPublishedTrueAndCategoryIgnoreCaseAndIdNotOrderByDisplayOrderAsc(String category, UUID id);

    @Query("select distinct p.category from Project p where p.published = true order by p.category")
    List<String> findPublishedCategories();

    long countByPublishedTrue();
}
