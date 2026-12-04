package com.company.agency.portfolio;

import com.company.agency.common.PageResponse;
import com.company.agency.common.exception.NotFoundException;
import com.company.agency.common.util.SlugUtil;
import com.company.agency.common.util.UrlSanitizer;
import com.company.agency.portfolio.dto.ProjectImageRequest;
import com.company.agency.portfolio.dto.ProjectRequest;
import com.company.agency.portfolio.dto.ProjectResponse;
import com.company.agency.portfolio.dto.ProjectSummaryResponse;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class PortfolioService {

    private final ProjectRepository repository;

    public PortfolioService(ProjectRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public PageResponse<ProjectSummaryResponse> publicList(int page, int size, String category) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 24);
        Pageable pageable = PageRequest.of(safePage, safeSize,
                Sort.by(Sort.Order.asc("displayOrder"), Sort.Order.desc("createdAt")));
        Page<Project> result = (category == null || category.isBlank())
                ? repository.findByPublishedTrue(pageable)
                : repository.findByPublishedTrueAndCategoryIgnoreCase(category.trim(), pageable);
        return PageResponse.from(result, ProjectSummaryResponse::from);
    }

    @Transactional(readOnly = true)
    public List<ProjectSummaryResponse> featured(int limit) {
        int safeLimit = Math.min(Math.max(1, limit), 12);
        return repository.findByPublishedTrueAndFeaturedTrueOrderByDisplayOrderAsc(PageRequest.of(0, safeLimit))
                .stream().map(ProjectSummaryResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<String> categories() {
        return repository.findPublishedCategories();
    }

    @Transactional(readOnly = true)
    public ProjectResponse publicBySlug(String slug) {
        Project project = repository.findBySlugAndPublishedTrue(slug)
                .orElseThrow(() -> new NotFoundException("Project not found."));
        List<ProjectSummaryResponse> related = repository
                .findTop3ByPublishedTrueAndCategoryIgnoreCaseAndIdNotOrderByDisplayOrderAsc(project.getCategory(), project.getId())
                .stream().map(ProjectSummaryResponse::from).toList();
        return ProjectResponse.from(project, related);
    }

    @Transactional(readOnly = true)
    public PageResponse<ProjectSummaryResponse> adminList(int page, int size, String query, String category, Boolean published) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 100);
        Pageable pageable = PageRequest.of(safePage, safeSize,
                Sort.by(Sort.Order.asc("displayOrder"), Sort.Order.desc("createdAt")));

        Specification<Project> specification = (root, criteriaQuery, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (query != null && !query.isBlank()) {
                String like = "%" + query.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("title")), like),
                        cb.like(cb.lower(root.get("summary")), like),
                        cb.like(cb.lower(root.get("category")), like)
                ));
            }
            if (category != null && !category.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("category")), category.trim().toLowerCase()));
            }
            if (published != null) {
                predicates.add(cb.equal(root.get("published"), published));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<Project> result = repository.findAll(specification, pageable);
        return PageResponse.from(result, ProjectSummaryResponse::from);
    }

    @Transactional(readOnly = true)
    public ProjectResponse adminById(UUID id) {
        return ProjectResponse.from(find(id), List.of());
    }

    @Transactional
    public ProjectResponse create(ProjectRequest request) {
        Project project = new Project();
        apply(project, request, true);
        Project saved = repository.saveAndFlush(project);
        return ProjectResponse.from(saved, List.of());
    }

    @Transactional
    public ProjectResponse update(UUID id, ProjectRequest request) {
        Project project = find(id);
        apply(project, request, false);
        Project saved = repository.saveAndFlush(project);
        return ProjectResponse.from(saved, List.of());
    }

    @Transactional
    public void delete(UUID id) {
        repository.delete(find(id));
    }

    private Project find(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new NotFoundException("Project not found."));
    }

    private void apply(Project project, ProjectRequest request, boolean creating) {
        project.setTitle(request.title().trim());
        String requestedSlug = request.slug() == null || request.slug().isBlank() ? request.title() : request.slug();
        String slug = SlugUtil.slugify(requestedSlug);
        boolean taken = creating
                ? repository.existsBySlug(slug)
                : repository.existsBySlugAndIdNot(slug, project.getId());
        if (taken) {
            slug = SlugUtil.uniqueSlug(slug, candidate -> creating
                    ? repository.existsBySlug(candidate)
                    : repository.existsBySlugAndIdNot(candidate, project.getId()));
        }
        project.setSlug(slug);
        project.setSummary(request.summary().trim());
        project.setDescription(request.description().trim());
        project.setCategory(request.category().trim());
        project.setCoverImageUrl(UrlSanitizer.imageUrl(request.coverImageUrl()));
        project.setDemoUrl(UrlSanitizer.externalUrl(request.demoUrl()));
        project.setGithubUrl(UrlSanitizer.externalUrl(request.githubUrl()));
        project.setTechnologies(cleanList(request.technologies()));
        project.setChallenge(trimToNull(request.challenge()));
        project.setSolution(trimToNull(request.solution()));
        project.setOutcome(trimToNull(request.outcome()));
        project.setClientDisplayName(trimToNull(request.clientDisplayName()));
        project.setCompletedYear(request.completedYear());
        project.setFeatured(request.featured() != null && request.featured());
        project.setPublished(request.published() != null && request.published());
        project.setDisplayOrder(request.displayOrder() == null ? 0 : request.displayOrder());
        project.setSeoTitle(trimToNull(request.seoTitle()));
        project.setSeoDescription(trimToNull(request.seoDescription()));

        project.getImages().clear();
        if (request.images() != null) {
            for (ProjectImageRequest imageRequest : request.images()) {
                ProjectImage image = new ProjectImage();
                image.setProject(project);
                image.setImageUrl(UrlSanitizer.imageUrl(imageRequest.imageUrl()));
                image.setAltText(trimToNull(imageRequest.altText()));
                image.setDisplayOrder(imageRequest.displayOrder() == null ? 0 : Math.max(0, imageRequest.displayOrder()));
                project.getImages().add(image);
            }
        }
    }

    private List<String> cleanList(List<String> values) {
        if (values == null) {
            return List.of();
        }
        return values.stream()
                .filter(v -> v != null && !v.isBlank())
                .map(String::trim)
                .distinct()
                .limit(30)
                .toList();
    }

    private String trimToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
