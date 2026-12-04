package com.company.agency.blog;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface BlogPostRepository extends JpaRepository<BlogPost, UUID>, JpaSpecificationExecutor<BlogPost> {

    Optional<BlogPost> findBySlug(String slug);

    Optional<BlogPost> findBySlugAndStatus(String slug, BlogStatus status);

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, UUID id);

    List<BlogPost> findByStatusAndFeaturedTrueOrderByPublishedAtDesc(BlogStatus status, Pageable pageable);

    List<BlogPost> findTop3ByStatusAndCategoryIdAndIdNotOrderByPublishedAtDesc(BlogStatus status, UUID categoryId, UUID id);

    long countByStatus(BlogStatus status);

    long countByCategoryId(UUID categoryId);

    long countByCategoryIdAndStatus(UUID categoryId, BlogStatus status);
}
