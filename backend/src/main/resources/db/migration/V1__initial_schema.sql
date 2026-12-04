-- TechNova Solutions initial schema.
-- UUID keys, referential integrity, explicit constraints and indexes.

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    role VARCHAR(20) NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT ck_users_role CHECK (role IN ('SUPER_ADMIN', 'ADMIN'))
);

CREATE TABLE services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(160) NOT NULL,
    title VARCHAR(150) NOT NULL,
    short_description VARCHAR(500) NOT NULL,
    description TEXT NOT NULL,
    detailed_information TEXT,
    icon VARCHAR(80),
    image_url TEXT,
    features JSONB NOT NULL DEFAULT '[]'::jsonb,
    technologies JSONB NOT NULL DEFAULT '[]'::jsonb,
    benefits JSONB NOT NULL DEFAULT '[]'::jsonb,
    seo_title VARCHAR(160),
    seo_description VARCHAR(320),
    cta_label VARCHAR(80) NOT NULL DEFAULT 'Get a quote',
    cta_url VARCHAR(255),
    published BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_services_slug UNIQUE (slug)
);
CREATE INDEX idx_services_published_order ON services (published, display_order);

CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(160) NOT NULL,
    title VARCHAR(180) NOT NULL,
    summary VARCHAR(600) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    cover_image_url TEXT,
    demo_url TEXT,
    github_url TEXT,
    technologies JSONB NOT NULL DEFAULT '[]'::jsonb,
    challenge TEXT,
    solution TEXT,
    outcome TEXT,
    client_display_name VARCHAR(150),
    completed_year INTEGER,
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    published BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INTEGER NOT NULL DEFAULT 0,
    seo_title VARCHAR(160),
    seo_description VARCHAR(320),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_projects_slug UNIQUE (slug),
    CONSTRAINT ck_projects_year CHECK (completed_year IS NULL OR (completed_year >= 1980 AND completed_year <= 2100))
);
CREATE INDEX idx_projects_published_order ON projects (published, display_order);
CREATE INDEX idx_projects_category ON projects (category);
CREATE INDEX idx_projects_featured ON projects (featured) WHERE published = TRUE;

CREATE TABLE project_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL,
    image_url TEXT NOT NULL,
    alt_text VARCHAR(255),
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT fk_project_images_project FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE
);
CREATE INDEX idx_project_images_project ON project_images (project_id, display_order);

CREATE TABLE inquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference VARCHAR(30) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(40) NOT NULL,
    company VARCHAR(180),
    country VARCHAR(100) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    budget_min NUMERIC(14, 2),
    budget_max NUMERIC(14, 2),
    project_description TEXT NOT NULL,
    expected_timeline VARCHAR(100) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'NEW',
    source VARCHAR(30) NOT NULL DEFAULT 'WEBSITE',
    internal_notes TEXT,
    ip_address VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_inquiries_reference UNIQUE (reference),
    CONSTRAINT ck_inquiries_status CHECK (status IN ('NEW', 'CONTACTED', 'IN_DISCUSSION', 'PROPOSAL_SENT', 'CONVERTED', 'REJECTED', 'CLOSED')),
    CONSTRAINT ck_inquiries_currency CHECK (currency IN ('INR', 'USD', 'EUR', 'GBP', 'AUD', 'CAD', 'SGD', 'AED')),
    CONSTRAINT ck_inquiries_budget CHECK (budget_min IS NULL OR budget_max IS NULL OR budget_max >= budget_min)
);
CREATE INDEX idx_inquiries_status ON inquiries (status);
CREATE INDEX idx_inquiries_created ON inquiries (created_at DESC);
CREATE INDEX idx_inquiries_email ON inquiries (email);
CREATE INDEX idx_inquiries_reference ON inquiries (reference);

CREATE SEQUENCE inquiry_reference_seq START WITH 1001 INCREMENT BY 1;

CREATE TABLE inquiry_services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    inquiry_id UUID NOT NULL,
    service_id UUID,
    service_title VARCHAR(150) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT fk_inquiry_services_inquiry FOREIGN KEY (inquiry_id) REFERENCES inquiries (id) ON DELETE CASCADE,
    CONSTRAINT fk_inquiry_services_service FOREIGN KEY (service_id) REFERENCES services (id) ON DELETE SET NULL,
    CONSTRAINT uq_inquiry_service_title UNIQUE (inquiry_id, service_title)
);
CREATE INDEX idx_inquiry_services_inquiry ON inquiry_services (inquiry_id);
CREATE INDEX idx_inquiry_services_service ON inquiry_services (service_id);

CREATE TABLE testimonials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_name VARCHAR(150) NOT NULL,
    client_role VARCHAR(150),
    client_company VARCHAR(180),
    content TEXT NOT NULL,
    rating SMALLINT,
    avatar_url TEXT,
    published BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_testimonials_rating CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5))
);
CREATE INDEX idx_testimonials_published_order ON testimonials (published, display_order);

CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(120) NOT NULL,
    description VARCHAR(500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_categories_name UNIQUE (name),
    CONSTRAINT uq_categories_slug UNIQUE (slug)
);

CREATE TABLE blog_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(180) NOT NULL,
    title VARCHAR(220) NOT NULL,
    excerpt VARCHAR(600) NOT NULL,
    content TEXT NOT NULL,
    cover_image_url TEXT,
    category_id UUID,
    author_name VARCHAR(150) NOT NULL,
    author_role VARCHAR(150),
    author_avatar_url TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    published_at TIMESTAMPTZ,
    reading_minutes INTEGER,
    tags JSONB NOT NULL DEFAULT '[]'::jsonb,
    seo_title VARCHAR(160),
    seo_description VARCHAR(320),
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_blog_posts_slug UNIQUE (slug),
    CONSTRAINT fk_blog_posts_category FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE SET NULL,
    CONSTRAINT ck_blog_posts_status CHECK (status IN ('DRAFT', 'PUBLISHED')),
    CONSTRAINT ck_blog_posts_reading CHECK (reading_minutes IS NULL OR reading_minutes > 0)
);
CREATE INDEX idx_blog_posts_status_published ON blog_posts (status, published_at DESC);
CREATE INDEX idx_blog_posts_category ON blog_posts (category_id);
CREATE INDEX idx_blog_posts_featured ON blog_posts (featured) WHERE status = 'PUBLISHED';

CREATE TABLE site_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    setting_key VARCHAR(100) NOT NULL,
    setting_value TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_site_settings_key UNIQUE (setting_key)
);

CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    token_hash VARCHAR(64) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked BOOLEAN NOT NULL DEFAULT FALSE,
    replaced_by_hash VARCHAR(64),
    ip_address VARCHAR(64),
    user_agent VARCHAR(500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_refresh_tokens_hash UNIQUE (token_hash),
    CONSTRAINT fk_refresh_tokens_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);
CREATE INDEX idx_refresh_tokens_user ON refresh_tokens (user_id);
CREATE INDEX idx_refresh_tokens_expiry ON refresh_tokens (expires_at);

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id UUID,
    actor_email VARCHAR(255),
    action VARCHAR(80) NOT NULL,
    entity_type VARCHAR(80) NOT NULL,
    entity_id VARCHAR(80),
    details JSONB,
    ip_address VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT fk_audit_logs_actor FOREIGN KEY (actor_id) REFERENCES users (id) ON DELETE SET NULL
);
CREATE INDEX idx_audit_logs_created ON audit_logs (created_at DESC);
CREATE INDEX idx_audit_logs_entity ON audit_logs (entity_type, entity_id);

-- Keep updated_at accurate even for SQL run outside the application.
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
    t TEXT;
BEGIN
    FOREACH t IN ARRAY ARRAY['users', 'services', 'projects', 'project_images', 'inquiries',
        'inquiry_services', 'testimonials', 'categories', 'blog_posts', 'site_settings',
        'refresh_tokens', 'audit_logs']
    LOOP
        EXECUTE format('CREATE TRIGGER trg_%s_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at()', t, t);
    END LOOP;
END;
$$;

-- ---------------------------------------------------------------------------
-- Initial site settings. Contact details are intentionally blank until the
-- administrator configures the real company information.
-- ---------------------------------------------------------------------------
INSERT INTO site_settings (setting_key, setting_value) VALUES
    ('company.name', 'TechNova Solutions'),
    ('company.legalName', 'TechNova Solutions'),
    ('company.tagline', 'Software engineering for ambitious teams.'),
    ('company.email', ''),
    ('company.phone', ''),
    ('company.whatsapp', ''),
    ('company.address', ''),
    ('company.logoUrl', ''),
    ('company.faviconUrl', ''),
    ('social.linkedin', ''),
    ('social.github', ''),
    ('social.twitter', ''),
    ('social.instagram', ''),
    ('social.youtube', ''),
    ('footer.about', 'We design and build web, mobile, cloud and AI solutions for organisations in India and around the world.'),
    ('footer.copyright', 'All rights reserved.'),
    ('seo.defaultTitle', 'TechNova Solutions | Custom Software, Web, Mobile & AI Development'),
    ('seo.defaultDescription', 'TechNova Solutions is a software development agency building custom web, mobile, cloud and AI-powered solutions for businesses in India and worldwide.'),
    ('seo.ogImageUrl', ''),
    ('contact.businessHours', 'Monday to Friday, 9:00 to 18:00 IST'),
    ('legal.lastUpdated', to_char(now(), 'FMMonth DD, YYYY'))
ON CONFLICT (setting_key) DO NOTHING;

INSERT INTO categories (name, slug, description) VALUES
    ('Engineering', 'engineering', 'Practical notes on building reliable software.'),
    ('AI & Automation', 'ai-automation', 'Applied AI, workflow automation and intelligent products.'),
    ('Cloud & DevOps', 'cloud-devops', 'Deployment, infrastructure and operational excellence.'),
    ('Product & Design', 'product-design', 'Turning business requirements into usable products.')
ON CONFLICT (slug) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Service catalogue. These are the ten services offered by the agency.
-- Descriptions are real service information, not client claims or metrics.
-- ---------------------------------------------------------------------------
INSERT INTO services (slug, title, short_description, description, detailed_information, icon, features, technologies, benefits, seo_title, seo_description, cta_label, published, display_order) VALUES
(
 'web-development',
 'Web Development',
 'Fast, accessible and maintainable web applications built around your business processes.',
 'We design and build modern web applications that are secure, responsive and ready to grow with your organisation.',
 'Our web development engagements cover discovery, architecture, interface design, implementation, testing and deployment. We work in short, transparent iterations so you can see progress and provide feedback early. Every build includes responsive layouts, accessibility checks, performance budgets, automated tests and documentation. Whether you need a customer portal, an internal operations tool or a public-facing platform, we choose the simplest architecture that meets the requirement.',
 'Globe',
 '["Responsive interfaces for every device","Accessible, keyboard-friendly user journeys","Server-side validation and secure authentication","Performance budgets and Core Web Vitals checks","Automated tests and deployment pipelines"]'::jsonb,
 '["React","TypeScript","Next.js","Spring Boot","PostgreSQL","Tailwind CSS"]'::jsonb,
 '["A maintainable codebase your team can own","Faster page loads and better search visibility","Secure forms and role-based access","A delivery process with clear milestones"]'::jsonb,
 'Web Application Development Services',
 'Custom web application development with React, TypeScript, Java and PostgreSQL. Responsive, accessible and production-ready.',
 'Discuss your web project',
 TRUE, 10
),
(
 'custom-software-development',
 'Custom Software Development',
 'Purpose-built software that removes operational friction instead of forcing your team into a generic tool.',
 'We turn complex workflows into dependable software, from initial discovery through long-term support.',
 'Custom software is the right choice when an off-the-shelf product cannot match the way your business actually works. We begin by mapping users, data and constraints, then design a modular system with clear boundaries. Delivery includes database design, API contracts, automated tests, deployment automation and handover documentation. We avoid unnecessary complexity and build only the capabilities that create measurable value.',
 'Code2',
 '["Workflow discovery and requirements mapping","Domain-driven modular architecture","Database and API design","Integration with existing business systems","Documentation and team handover"]'::jsonb,
 '["Java 21","Spring Boot","PostgreSQL","React","Docker","REST APIs"]'::jsonb,
 '["Software aligned to your real operating model","Lower manual effort and fewer spreadsheets","A clear ownership path with documentation","Room to extend without a rewrite"]'::jsonb,
 'Custom Software Development Company',
 'Custom software development for business-critical workflows. Discovery, architecture, implementation and support by an experienced engineering team.',
 'Plan your custom build',
 TRUE, 20
),
(
 'ai-automation',
 'AI & Automation',
 'Practical AI features and workflow automation that solve a defined problem and can be evaluated honestly.',
 'We help teams apply AI where it creates real leverage: document processing, knowledge search, customer support and repetitive back-office work.',
 'Our AI work starts with a measurable problem, not a technology demo. We assess data quality, privacy, cost and failure modes before choosing a model or approach. Typical projects include retrieval-augmented knowledge assistants, structured extraction from documents, classification, summarisation and human-in-the-loop workflows. We build evaluation sets, guardrails and audit trails so the system can be monitored after launch, and we are explicit about what the model can and cannot do.',
 'BrainCircuit',
 '["Problem and data readiness assessment","Retrieval-augmented knowledge assistants","Document extraction and classification","Human-in-the-loop review workflows","Evaluation, guardrails and monitoring"]'::jsonb,
 '["OpenAI API","Spring AI","Python","PostgreSQL","pgvector","LangChain"]'::jsonb,
 '["Automation of repetitive knowledge work","Faster access to trusted internal information","Explicit quality and safety checks","A path from pilot to production"]'::jsonb,
 'AI Development and Business Automation',
 'AI and automation services for document workflows, knowledge assistants and operational efficiency, with evaluation and guardrails built in.',
 'Explore an AI use case',
 TRUE, 30
),
(
 'mobile-app-development',
 'Mobile Application Development',
 'Native-quality mobile experiences connected to the systems your business already relies on.',
 'We build cross-platform mobile applications for customer engagement, field operations and internal teams.',
 'Mobile projects begin with the device context: connectivity, permissions, offline behaviour and store requirements. We use React Native for a shared codebase where it fits, and native tooling when platform-specific capabilities matter. Delivery covers app architecture, secure API integration, push notifications, offline storage, automated tests, store submission assets and release management. We also plan analytics and crash reporting so the app can be improved after launch.',
 'Smartphone',
 '["iOS and Android from a shared codebase","Offline-first data handling where needed","Push notifications and deep links","Secure authentication and storage","Store submission and release support"]'::jsonb,
 '["React Native","TypeScript","Expo","Kotlin","Swift","REST APIs"]'::jsonb,
 '["A consistent experience across devices","Faster release cycles with one codebase","Secure access to business data","A clear plan for store distribution"]'::jsonb,
 'Mobile App Development Services',
 'Cross-platform mobile app development for iOS and Android with secure APIs, offline support and release management.',
 'Scope your mobile app',
 TRUE, 40
),
(
 'cloud-devops',
 'Cloud & DevOps',
 'Reliable deployment foundations with observability, backups and a recovery path you have actually tested.',
 'We design and operate cloud environments that are secure, repeatable and cost-aware.',
 'Cloud and DevOps work is about reducing operational risk. We containerise applications, codify infrastructure, automate deployments and add health checks, logging, metrics and alerts. We also review backup schedules, restore procedures and access controls. The result is a deployment process your team can repeat confidently, with environments that are consistent from development through production. We document every operational decision and provide runbooks for common incidents.',
 'Cloud',
 '["Containerisation and orchestration","CI/CD pipeline design","Infrastructure as code","Monitoring, logging and alerting","Backup, restore and incident runbooks"]'::jsonb,
 '["Docker","Kubernetes","AWS","Azure","GitHub Actions","Terraform","Prometheus","Grafana"]'::jsonb,
 '["Repeatable, low-drama releases","Earlier detection of production issues","Tested backup and recovery procedures","Cloud spend that matches actual demand"]'::jsonb,
 'Cloud and DevOps Consulting',
 'Cloud and DevOps services: containers, CI/CD, infrastructure as code, observability and tested disaster recovery.',
 'Review your infrastructure',
 TRUE, 50
),
(
 'java-spring-boot-development',
 'Java / Spring Boot Development',
 'Enterprise-grade APIs and backend systems built with Java 21 and Spring Boot.',
 'We design and deliver robust Java services for high-value business workflows and integrations.',
 'Java and Spring Boot remain an excellent fit for systems that need strong typing, mature tooling, transactional integrity and long-term maintainability. We build modular Spring Boot applications with clear package boundaries, explicit DTOs, validated inputs, database migrations and integration tests. Security is designed in from the start: authentication, role-based authorization, audit logging and safe secret management. We can modernise legacy Java applications incrementally without disrupting live operations.',
 'Coffee',
 '["Modular Spring Boot services","PostgreSQL schema design and Flyway migrations","JWT and role-based security","Integration and contract testing","Incremental legacy modernisation"]'::jsonb,
 '["Java 21","Spring Boot","Spring Security","Spring Data JPA","PostgreSQL","Flyway","JUnit 5","Testcontainers"]'::jsonb,
 '["Stable, strongly typed business logic","Transactional consistency and clear boundaries","Security and auditability built in","A backend that is straightforward to operate"]'::jsonb,
 'Java and Spring Boot Development Company',
 'Java 21 and Spring Boot development for secure, maintainable backend systems, APIs and enterprise integrations.',
 'Talk to a Java engineer',
 TRUE, 60
),
(
 'dotnet-development',
 'DotNET Development',
 'Modern .NET applications and APIs for organisations with Microsoft-centred technology stacks.',
 'We build maintainable .NET services and web applications that integrate cleanly with the Microsoft ecosystem.',
 'Our .NET engagements use modern C# and ASP.NET Core with clear layering, dependency injection, validation and automated tests. We integrate with Microsoft Entra ID, SQL Server, Azure services and existing enterprise systems where required. Teams already invested in .NET get a delivery partner who respects their platform choices while applying current engineering practices and maintainable architecture.',
 'Layers',
 '["ASP.NET Core APIs and web applications","Microsoft Entra ID integration","SQL Server data modelling","Azure deployment and operations","Automated testing and code review"]'::jsonb,
 '["C#",".NET 8","ASP.NET Core","SQL Server","Azure","Entity Framework Core"]'::jsonb,
 '["A modern .NET codebase aligned with your team","Secure identity and access integration","Clean APIs for internal and external consumers","Straightforward Azure operations"]'::jsonb,
 'DotNET Development Services',
 'Modern .NET and ASP.NET Core development for APIs, web applications and Microsoft ecosystem integrations.',
 'Discuss your .NET project',
 TRUE, 70
),
(
 'saas-application-development',
 'SaaS Application Development',
 'Multi-tenant products with the account model, billing hooks and operational foundations to grow.',
 'We help founders and established businesses turn a software idea into a dependable SaaS product.',
 'SaaS products need more than a user interface. We design tenant isolation, role and permission models, onboarding, subscription state, audit trails and usage limits. The architecture is chosen for the expected scale and kept as simple as possible. We deliver in milestones, beginning with the smallest useful product that can validate demand, then extend based on real usage rather than speculation.',
 'Rocket',
 '["Multi-tenant data and permission models","Subscription and billing integration","Onboarding and account administration","Usage tracking and audit trails","Product analytics foundations"]'::jsonb,
 '["React","TypeScript","Spring Boot","PostgreSQL","Stripe","Docker","AWS"]'::jsonb,
 '["A focused first release that validates demand","Tenant boundaries designed from day one","Billing and permissions that are not bolted on","A product foundation that can scale"]'::jsonb,
 'SaaS Product Development Services',
 'SaaS application development with multi-tenant architecture, billing integration, permissions and product analytics.',
 'Validate your SaaS idea',
 TRUE, 80
),
(
 'api-development-integration',
 'API Development and Integration',
 'Well-designed APIs and dependable integrations between the tools your business depends on.',
 'We connect systems with documented, secure and observable APIs.',
 'Integrations fail quietly when contracts, retries and failure handling are an afterthought. We design explicit API contracts, idempotent operations, pagination, rate limits and clear error responses. For third-party integrations we handle authentication, webhook verification, retry policies and dead-letter handling. Every integration includes monitoring and documentation so failures can be diagnosed without guesswork.',
 'Plug',
 '["REST and webhook API design","Third-party service integrations","Authentication and rate limiting","Retry and failure handling","OpenAPI documentation"]'::jsonb,
 '["Spring Boot","OpenAPI","PostgreSQL","OAuth 2.0","Webhooks","Docker"]'::jsonb,
 '["Systems that exchange data reliably","Clear contracts for internal and external teams","Fewer silent failures","Documentation that supports maintenance"]'::jsonb,
 'API Development and Integration Services',
 'Secure API development and third-party integration services with OpenAPI documentation and resilient failure handling.',
 'Connect your systems',
 TRUE, 90
),
(
 'software-maintenance-support',
 'Software Maintenance and Support',
 'Planned maintenance, security updates and responsive support for software already in production.',
 'We keep existing applications secure, stable and aligned with changing business needs.',
 'Maintenance is a defined service, not an afterthought. We begin with a code and infrastructure review, then agree on response expectations, release cadence and a prioritised backlog. Work can include dependency and security updates, bug fixes, performance improvements, small feature changes and operational monitoring. Every change is tested and documented, and we report on what was delivered so the engagement stays transparent.',
 'LifeBuoy',
 '["Code and infrastructure health review","Security and dependency updates","Bug fixing and performance work","Small feature enhancements","Monitoring and release support"]'::jsonb,
 '["Java","Spring Boot","React","PostgreSQL","Docker","GitHub Actions"]'::jsonb,
 '["Reduced security and reliability risk","A predictable maintenance cadence","Clear priorities and reporting","A team that understands your existing system"]'::jsonb,
 'Software Maintenance and Support Services',
 'Software maintenance and support services for existing applications: security updates, bug fixes, performance and release support.',
 'Plan your maintenance',
 TRUE, 100
)
ON CONFLICT (slug) DO NOTHING;
