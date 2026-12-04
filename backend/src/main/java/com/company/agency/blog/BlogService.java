package com.company.agency.blog;

import com.company.agency.blog.dto.BlogPostRequest;
import com.company.agency.blog.dto.BlogPostResponse;
import com.company.agency.blog.dto.BlogPostSummaryResponse;
import com.company.agency.blog.dto.CategoryRequest;
import com.company.agency.blog.dto.CategoryResponse;
import com.company.agency.common.PageResponse;
import com.company.agency.common.exception.ConflictException;
import com.company.agency.common.exception.NotFoundException;
import com.company.agency.common.util.SlugUtil;
import com.company.agency.common.util.UrlSanitizer;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class BlogService {

    private final BlogPostRepository postRepository;
    private final CategoryRepository categoryRepository;

    public BlogService(BlogPostRepository postRepository, CategoryRepository categoryRepository) {
        this.postRepository = postRepository;
        this.categoryRepository = categoryRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<BlogPostSummaryResponse> publicList(int page, int size, String categorySlug, String query) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 24);
        Pageable pageable = PageRequest.of(safePage, safeSize,
                Sort.by(Sort.Order.desc("publishedAt"), Sort.Order.desc("createdAt")));
        Page<BlogPost> result = postRepository.findAll(publicSpecification(categorySlug, query), pageable);
        return PageResponse.from(result, BlogPostSummaryResponse::from);
    }

    @Transactional(readOnly = true)
    public List<BlogPostSummaryResponse> featured(int limit) {
        int safeLimit = Math.min(Math.max(1, limit), 12);
        List<BlogPost> posts = postRepository.findByStatusAndFeaturedTrueOrderByPublishedAtDesc(
                BlogStatus.PUBLISHED, PageRequest.of(0, safeLimit));
        if (posts.isEmpty()) {
            posts = postRepository.findAll(publicSpecification(null, null),
                    PageRequest.of(0, safeLimit, Sort.by(Sort.Order.desc("publishedAt")))).getContent();
        }
        return posts.stream().map(BlogPostSummaryResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public BlogPostResponse publicBySlug(String slug) {
        BlogPost post = postRepository.findBySlugAndStatus(slug, BlogStatus.PUBLISHED)
                .orElseThrow(() -> new NotFoundException("Article not found."));
        List<BlogPostSummaryResponse> related = post.getCategory() == null
                ? List.of()
                : postRepository.findTop3ByStatusAndCategoryIdAndIdNotOrderByPublishedAtDesc(
                        BlogStatus.PUBLISHED, post.getCategory().getId(), post.getId())
                .stream().map(BlogPostSummaryResponse::from).toList();
        return BlogPostResponse.from(post, related);
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> publicCategories() {
        return categoryRepository.findAllByOrderByNameAsc().stream()
                .map(category -> CategoryResponse.from(category,
                        postRepository.countByCategoryIdAndStatus(category.getId(), BlogStatus.PUBLISHED)))
                .filter(category -> category.publishedPosts() > 0)
                .toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<BlogPostSummaryResponse> adminList(int page, int size, String query, BlogStatus status,
                                                           UUID categoryId) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 100);
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(Sort.Order.desc("createdAt")));
        Specification<BlogPost> specification = (root, criteriaQuery, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (query != null && !query.isBlank()) {
                String like = "%" + query.trim().toLowerCase(Locale.ROOT) + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("title")), like),
                        cb.like(cb.lower(root.get("excerpt")), like),
                        cb.like(cb.lower(root.get("authorName")), like)
                ));
            }
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        return PageResponse.from(postRepository.findAll(specification, pageable), BlogPostSummaryResponse::from);
    }

    @Transactional(readOnly = true)
    public BlogPostResponse adminById(UUID id) {
        return BlogPostResponse.from(findPost(id), List.of());
    }

    @Transactional
    public BlogPostResponse create(BlogPostRequest request) {
        BlogPost post = new BlogPost();
        apply(post, request, true);
        return BlogPostResponse.from(postRepository.saveAndFlush(post), List.of());
    }

    @Transactional
    public BlogPostResponse update(UUID id, BlogPostRequest request) {
        BlogPost post = findPost(id);
        apply(post, request, false);
        return BlogPostResponse.from(postRepository.saveAndFlush(post), List.of());
    }

    @Transactional
    public void delete(UUID id) {
        postRepository.delete(findPost(id));
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> adminCategories() {
        return categoryRepository.findAllByOrderByNameAsc().stream()
                .map(category -> CategoryResponse.from(category,
                        postRepository.countByCategoryIdAndStatus(category.getId(), BlogStatus.PUBLISHED)))
                .toList();
    }

    @Transactional
    public CategoryResponse createCategory(CategoryRequest request) {
        if (categoryRepository.existsByNameIgnoreCase(request.name().trim())) {
            throw new ConflictException("A category with that name already exists.");
        }
        Category category = new Category();
        applyCategory(category, request, true);
        Category saved = categoryRepository.save(category);
        return CategoryResponse.from(saved, 0);
    }

    @Transactional
    public CategoryResponse updateCategory(UUID id, CategoryRequest request) {
        Category category = findCategory(id);
        if (categoryRepository.existsByNameIgnoreCaseAndIdNot(request.name().trim(), id)) {
            throw new ConflictException("A category with that name already exists.");
        }
        applyCategory(category, request, false);
        Category saved = categoryRepository.save(category);
        return CategoryResponse.from(saved,
                postRepository.countByCategoryIdAndStatus(saved.getId(), BlogStatus.PUBLISHED));
    }

    @Transactional
    public void deleteCategory(UUID id) {
        Category category = findCategory(id);
        if (postRepository.countByCategoryId(id) > 0) {
            throw new ConflictException("This category is used by articles and cannot be deleted.");
        }
        categoryRepository.delete(category);
    }

    private void apply(BlogPost post, BlogPostRequest request, boolean creating) {
        post.setTitle(request.title().trim());
        String requestedSlug = request.slug() == null || request.slug().isBlank() ? request.title() : request.slug();
        String slug = SlugUtil.slugify(requestedSlug);
        boolean taken = creating
                ? postRepository.existsBySlug(slug)
                : postRepository.existsBySlugAndIdNot(slug, post.getId());
        if (taken) {
            slug = SlugUtil.uniqueSlug(slug, candidate -> creating
                    ? postRepository.existsBySlug(candidate)
                    : postRepository.existsBySlugAndIdNot(candidate, post.getId()));
        }
        post.setSlug(slug);
        post.setExcerpt(request.excerpt().trim());
        post.setContent(request.content().trim());
        post.setCoverImageUrl(UrlSanitizer.imageUrl(request.coverImageUrl()));
        post.setCategory(request.categoryId() == null ? null : findCategory(request.categoryId()));
        post.setAuthorName(request.authorName().trim());
        post.setAuthorRole(trimToNull(request.authorRole()));
        post.setAuthorAvatarUrl(UrlSanitizer.imageUrl(request.authorAvatarUrl()));
        post.setStatus(request.status());
        if (request.status() == BlogStatus.PUBLISHED) {
            Instant publishedAt = request.publishedAt() == null ? post.getPublishedAt() : request.publishedAt();
            if (publishedAt == null || publishedAt.isAfter(Instant.now())) {
                publishedAt = Instant.now();
            }
            post.setPublishedAt(publishedAt);
        } else {
            post.setPublishedAt(request.publishedAt());
        }
        post.setReadingMinutes(request.readingMinutes() == null
                ? calculateReadingMinutes(request.content())
                : request.readingMinutes());
        post.setTags(cleanList(request.tags()));
        post.setSeoTitle(trimToNull(request.seoTitle()));
        post.setSeoDescription(trimToNull(request.seoDescription()));
        post.setFeatured(request.featured() != null && request.featured());
    }

    private void applyCategory(Category category, CategoryRequest request, boolean creating) {
        category.setName(request.name().trim());
        String requestedSlug = request.slug() == null || request.slug().isBlank() ? request.name() : request.slug();
        String slug = SlugUtil.slugify(requestedSlug);
        boolean taken = creating
                ? categoryRepository.existsBySlug(slug)
                : categoryRepository.existsBySlugAndIdNot(slug, category.getId());
        if (taken) {
            slug = SlugUtil.uniqueSlug(slug, candidate -> creating
                    ? categoryRepository.existsBySlug(candidate)
                    : categoryRepository.existsBySlugAndIdNot(candidate, category.getId()));
        }
        category.setSlug(slug);
        category.setDescription(trimToNull(request.description()));
    }

    private Specification<BlogPost> publicSpecification(String categorySlug, String query) {
        return (root, criteriaQuery, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("status"), BlogStatus.PUBLISHED));
            if (categorySlug != null && !categorySlug.isBlank()) {
                Join<BlogPost, Category> categoryJoin = root.join("category", JoinType.LEFT);
                predicates.add(cb.equal(categoryJoin.get("slug"), categorySlug.trim()));
            }
            if (query != null && !query.isBlank()) {
                String like = "%" + query.trim().toLowerCase(Locale.ROOT) + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("title")), like),
                        cb.like(cb.lower(root.get("excerpt")), like),
                        cb.like(cb.lower(root.get("content")), like)
                ));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private BlogPost findPost(UUID id) {
        return postRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Article not found."));
    }

    private Category findCategory(UUID id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Category not found."));
    }

    private int calculateReadingMinutes(String content) {
        int words = content == null ? 0 : content.trim().split("\\s+").length;
        return Math.max(1, Math.min(180, (int) Math.ceil(words / 200.0)));
    }

    private List<String> cleanList(List<String> values) {
        if (values == null) {
            return List.of();
        }
        return values.stream()
                .filter(v -> v != null && !v.isBlank())
                .map(String::trim)
                .distinct()
                .limit(15)
                .toList();
    }

    private String trimToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
