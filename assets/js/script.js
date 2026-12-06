
// =======================================
// 1. Theme Management
// =======================================

const themeToggle = document.getElementById("theme-toggle");

function setTheme(theme) {
    const isLight = theme === "light";

    document.body.classList.toggle("light-mode", isLight);

    themeToggle.textContent = isLight ? "☾" : "☀";

    themeToggle.setAttribute(
        "aria-label",
        isLight ? "Switch to dark mode" : "Switch to light mode"
    );

    localStorage.setItem("theme", theme);
}

const savedTheme = localStorage.getItem("theme") || "dark";

setTheme(savedTheme);

themeToggle.addEventListener("click", () => {
    const isLight = document.body.classList.contains("light-mode");

    setTheme(isLight ? "dark" : "light");
});


// =======================================
// 2. Automatic Footer Year
// =======================================

document.getElementById("current-year").textContent =
    new Date().getFullYear();


// =======================================
// 3. Load Technical Skills
// =======================================

async function loadSkills() {
    const container = document.getElementById("skills-container");

    try {
        const response = await fetch("data/skills.json");

        if (!response.ok) {
            throw new Error("Failed to load skills");
        }

        const skillsData = await response.json();

        container.replaceChildren();

        skillsData.forEach(group => {
            const card = document.createElement("div");
            card.className = "skill-card";

            const title = document.createElement("h3");
            title.textContent = group.category;

            const tags = document.createElement("div");
            tags.className = "tags";

            group.skills.forEach(skill => {
                const tag = document.createElement("span");
                tag.className = "tag";
                tag.textContent = skill;

                tags.appendChild(tag);
            });

            card.appendChild(title);
            card.appendChild(tags);
            container.appendChild(card);
        });

    } catch (error) {
        console.error("Error loading skills:", error);
        container.textContent = "Unable to load skills.";
    }
}

loadSkills();


// =======================================
// 4. Projects Management
// =======================================

let projects = [];
let activeCategory = "all";

const projectsContainer =
    document.getElementById("projects-container");

const emptyProjects =
    document.getElementById("empty-projects");

const filterButtons =
    document.querySelectorAll(".filter-btn");

const categoryNames = {
    analytics: "Data Analytics & BI",
    ai: "AI & Machine Learning"
};


// Load projects from JSON

async function loadProjects() {

    try {

        const response = await fetch("data/projects.json");

        if (!response.ok) {
            throw new Error("Failed to load projects");
        }

        projects = await response.json();

        renderProjects();

    } catch (error) {

        console.error("Error loading projects:", error);

        emptyProjects.hidden = false;

        emptyProjects.querySelector("h3").textContent =
            "Unable to load projects";

        emptyProjects.querySelector("p").textContent =
            "Please try again later.";
    }
}


// Display projects

function renderProjects() {

    projectsContainer.replaceChildren();

    const filteredProjects = activeCategory === "all"
        ? projects
        : projects.filter(project =>
            project.category === activeCategory
        );

    emptyProjects.hidden = filteredProjects.length > 0;

    projectsContainer.hidden =
        filteredProjects.length === 0;

    emptyProjects.querySelector("h3").textContent =
        "Projects Coming Soon";

    emptyProjects.querySelector("p").textContent =
        "New projects will be published here.";

    filteredProjects.forEach(project => {

    if (project.layout === "case-study") {

        projectsContainer.appendChild(
            createCaseStudy(project)
        );

        return;
    }

        const card = document.createElement("article");
        card.className = "project-card";


        // Project image

        if (project.image) {

            const image = document.createElement("img");

            image.src = project.image;
            image.alt = project.title;
            image.loading = "lazy";

            card.appendChild(image);
        }


        // Project category

        const category = document.createElement("span");

        category.className = "section-label";

        category.textContent =
            categoryNames[project.category] || project.category;


        // Project title

        const title = document.createElement("h3");

        title.textContent = project.title;


        // Project description

        const description = document.createElement("p");

        description.textContent = project.description;


        // Project technologies

        const tags = document.createElement("div");

        tags.className = "tags";

        (project.technologies || []).forEach(technology => {

            const tag = document.createElement("span");

            tag.className = "tag";
            tag.textContent = technology;

            tags.appendChild(tag);
        });


        // Project links

        const links = document.createElement("div");

        links.className = "project-links";

        const availableLinks = [

            {
                label: "View Project",
                url: project.details
            },

            {
                label: "GitHub",
                url: project.github
            },

            {
                label: "Live Demo",
                url: project.demo
            }
        ];

        availableLinks.forEach(item => {

            if (!item.url) return;

            const url = new URL(
                item.url,
                window.location.href
            );

            if (!["http:", "https:"].includes(url.protocol)) {
                return;
            }

            const link = document.createElement("a");

            link.href = url.href;
            link.textContent = item.label;
            link.className = "btn secondary";
            link.target = "_blank";
            link.rel = "noopener noreferrer";

            links.appendChild(link);
        });


        // Project heading

        card.append(category, title);


        // Project subtitle

        if (project.subtitle) {

            const subtitle = document.createElement("p");

            subtitle.className = "project-subtitle";
            subtitle.textContent = project.subtitle;

            subtitle.style.cssText =
                "font-size:.82rem;opacity:.78;margin:0;";

            card.appendChild(subtitle);
        }

        card.appendChild(description);


        // =======================================
        // Personal Contribution
        // =======================================

        if (project.contribution) {

            const contribution =
                document.createElement("div");

            contribution.className = "project-contribution";

            contribution.style.cssText =
                "border-top:1px solid rgba(128,128,128,.25);" +
                "padding-top:14px;" +
                "margin-top:8px;";

            const heading = document.createElement("h4");

            heading.textContent = "My Contribution";

            heading.style.cssText =
                "font-size:.95rem;" +
                "margin:0 0 8px;" +
                "font-weight:600;";

            const summary = document.createElement("p");

            summary.textContent = project.contribution;

            contribution.append(heading, summary);


            // Contribution highlights

            if (
                Array.isArray(project.highlights) &&
                project.highlights.length
            ) {

                const list = document.createElement("ul");

                list.style.cssText =
                    "list-style:disc;" +
                    "padding-left:1.2rem;" +
                    "display:grid;" +
                    "gap:6px;" +
                    "margin:8px 0 0;" +
                    "font-size:.88rem;";

                project.highlights.forEach(highlight => {

                    const item = document.createElement("li");

                    item.textContent = highlight;

                    list.appendChild(item);
                });

                contribution.appendChild(list);
            }

            card.appendChild(contribution);
        }


        // =======================================
        // Model Performance
        // =======================================

        if (
            Array.isArray(project.metrics) &&
            project.metrics.length
        ) {

            const performance =
                document.createElement("div");

            performance.className = "project-performance";

            performance.style.cssText =
                "border-top:1px solid rgba(128,128,128,.25);" +
                "padding-top:14px;" +
                "margin-top:8px;" +
                "min-width:0;";

            const heading = document.createElement("h4");

            heading.textContent = "Model Performance";

            heading.style.cssText =
                "font-size:.95rem;" +
                "margin:0 0 12px;" +
                "font-weight:600;";


            // Metrics grid

            const grid = document.createElement("div");

            grid.className = "project-metrics";

            grid.style.cssText =
                "display:grid;" +
                "grid-template-columns:repeat(auto-fit,minmax(min(100%,120px),1fr));" +
                "gap:10px;";

            project.metrics.forEach(metric => {

                const tile = document.createElement("div");

                tile.style.cssText =
                    "border:1px solid rgba(128,128,128,.25);" +
                    "background:rgba(128,128,128,.06);" +
                    "border-radius:10px;" +
                    "padding:12px;" +
                    "min-width:0;";


                // Metric value

                const value =
                    document.createElement("strong");

                value.textContent = metric.value;

                value.style.cssText =
                    "display:block;" +
                    "font-size:1.2rem;" +
                    "font-weight:700;" +
                    "line-height:1.3;" +
                    "font-variant-numeric:tabular-nums;";


                // Metric label

                const label =
                    document.createElement("span");

                label.textContent = metric.label;

                label.style.cssText =
                    "display:block;" +
                    "font-size:.75rem;" +
                    "line-height:1.35;" +
                    "opacity:.82;" +
                    "margin-top:4px;";

                tile.append(value, label);

                grid.appendChild(tile);
            });

            performance.append(heading, grid);


            // Evaluation note

            if (project.evaluationNote) {

                const note = document.createElement("p");

                note.textContent = project.evaluationNote;

                note.style.cssText =
                    "font-size:.76rem;" +
                    "opacity:.78;" +
                    "margin:10px 0 0;";

                performance.appendChild(note);
            }

            card.appendChild(performance);
        }


        // Technologies and action buttons

        card.append(tags, links);

        projectsContainer.appendChild(card);
    });
}


// Project category filters

filterButtons.forEach(button => {

    button.setAttribute(
        "aria-pressed",
        String(button.classList.contains("active"))
    );

    button.addEventListener("click", () => {

        filterButtons.forEach(btn => {

            btn.classList.remove("active");

            btn.setAttribute(
                "aria-pressed",
                "false"
            );
        });

        button.classList.add("active");

        button.setAttribute(
            "aria-pressed",
            "true"
        );

        activeCategory = button.dataset.category;

        renderProjects();
    });
});


// Initialize projects

loadProjects();


// =======================================
// 5. Personal Profile Management
// =======================================

async function loadProfile() {

    try {

        const response =
            await fetch("data/profile.json");

        if (!response.ok) {
            throw new Error("Failed to load profile");
        }

        const profile = await response.json();

        renderAbout(profile);
        renderExperience(profile);
        renderContact(profile.links);

    } catch (error) {

        console.error("Error loading profile:", error);

        document.getElementById("about-content").textContent =
            "Unable to load profile information.";
    }
}


// =======================================
// 6. About Me
// =======================================

function renderAbout(profile) {

    document.getElementById("hero-title").textContent =
        profile.title;

    document.getElementById("about-content").textContent =
        profile.about;

}


// =======================================
// 7. Experience & Education
// =======================================

function renderExperience(profile) {

    const container =
        document.getElementById("experience-container");

    container.replaceChildren();

    function createElement(tag, className, text) {

        const element = document.createElement(tag);

        element.className = className;

        if (text !== undefined) {
            element.textContent = text;
        }

        return element;
    }

    // Professional Experience

    profile.experience.forEach(item => {

        const card = createElement("article", "career-card");

        card.append(
            createElement("span", "career-label", "PROFESSIONAL EXPERIENCE"),
            createElement("h3", "career-title", item.title),
            createElement("p", "career-organization", item.organization),
            createElement("p", "career-meta", item.location),
            createElement("p", "career-meta", item.date),
            createElement("span", "career-badge", item.duration)
        );

        const list = createElement("ul", "career-highlights");

        (item.highlights || []).forEach(point => {

            list.appendChild(
                createElement("li", "", point)
            );

        });

        card.appendChild(list);
        container.appendChild(card);

    });

    // Education

    const education = profile.education;

    const educationCard =
        createElement("article", "career-card");

    educationCard.append(
        createElement("span", "career-label", "EDUCATION"),
        createElement("h3", "career-title", education.degree),
        createElement("p", "career-organization", education.university),
        createElement("p", "career-meta", education.graduationYear)
    );

    const academic =
        createElement("div", "career-academic");

    academic.append(
        createElement("p", "career-meta", "Academic GPA"),
        createElement("strong", "career-gpa", education.gpa),
        createElement("span", "career-honors", education.honors)
    );

    educationCard.appendChild(academic);
    container.appendChild(educationCard);

}


// =======================================
// 8. Contact & CV Links
// =======================================

function renderContact(links) {

    const container =
        document.getElementById("contact-links");

    container.replaceChildren();


    // Social Icons

    const icons = {

        github: `<svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 .1.91 2.63 3.27 1.88.1-.73.39-1.23.71-1.51-2.5-.28-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.09 1.15a10.72 10.72 0 0 1 5.63 0c2.14-1.45 3.08-1.15 3.08-1.15.62 1.55.24 2.7.12 2.98.72.79 1.16 1.79 1.16 3.02 0 4.32-2.63 5.28-5.14 5.56.4.35.76 1.03.76 2.07v3.07c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75z"/>
        </svg>`,

        linkedin: `<svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M20.45 2H3.55C2.69 2 2 2.68 2 3.52v16.96C2 21.32 2.69 22 3.55 22h16.9c.86 0 1.55-.68 1.55-1.52V3.52C22 2.68 21.31 2 20.45 2zM8 19H5V9h3zm-1.5-11.3A1.75 1.75 0 1 1 6.5 4.2a1.75 1.75 0 0 1 0 3.5zM19 19h-3v-5c0-1.2-.3-2-1.5-2S13 13 13 14v5h-3V9h3v1.4c.6-1 1.5-1.7 2.8-1.7 2.4 0 3.2 1.5 3.2 4z"/>
        </svg>`,

        email: `<svg viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="1.8">
            <rect x="3" y="5" width="18" height="14" rx="2"/>
            <path d="m3 6 9 7 9-7"/>
        </svg>`,

        download: `<svg viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="1.8"
            stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 3v12"/>
            <path d="m7 10 5 5 5-5"/>
            <path d="M4 16v4h16v-4"/>
        </svg>`,

        copy: `<svg viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="1.8">
            <rect x="8" y="8" width="12" height="12" rx="2"/>
            <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>
        </svg>`
    };


    // Email Address & Copy Button

    if (links.email) {

        const emailBox = document.createElement("div");

        emailBox.className = "email-box";

        const emailIcon = document.createElement("span");

        emailIcon.className = "contact-icon";
        emailIcon.innerHTML = icons.email;

        const emailAddress = document.createElement("span");

        emailAddress.className = "email-address";
        emailAddress.textContent = links.email;

        const copyButton = document.createElement("button");

        copyButton.className = "copy-email-btn";
        copyButton.innerHTML = icons.copy + " Copy";

        const status = document.createElement("span");

        status.className = "copy-status";
        status.setAttribute("role", "status");

        copyButton.addEventListener("click", async () => {

            try {

                await navigator.clipboard.writeText(links.email);

                copyButton.textContent = "✓ Copied!";

                status.textContent =
                    "Email copied successfully.";

                setTimeout(() => {

                    copyButton.innerHTML =
                        icons.copy + " Copy";

                    status.textContent = "";

                }, 2500);

            } catch (error) {

                status.textContent =
                    "Please copy the email address manually.";
            }
        });

        emailBox.append(
            emailIcon,
            emailAddress,
            copyButton
        );

        container.append(emailBox, status);
    }


    // Contact Buttons

    const buttons = document.createElement("div");

    buttons.className = "contact-buttons";

    const contactItems = [

        {
            title: "GitHub",
            url: links.github,
            icon: icons.github
        },

        {
            title: "LinkedIn",
            url: links.linkedin,
            icon: icons.linkedin
        },

        {
            title: "Email",

            url: links.email
                ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(links.email)}`
                : "",

            icon: icons.email
        },

        {
            title: "Download CV",
            url: links.cv,
            icon: icons.download,
            download: true
        }
    ];

    contactItems.forEach(item => {

        if (!item.url) return;

        const link = document.createElement("a");

        link.href = item.url;

        link.className = item.download
            ? "btn primary contact-btn"
            : "btn secondary contact-btn";

        const icon = document.createElement("span");

        icon.className = "contact-icon";
        icon.innerHTML = item.icon;

        const text = document.createElement("span");

        text.textContent = item.title;

        link.append(icon, text);

        if (item.download) {

            link.setAttribute("download", "");

        } else {

            link.target = "_blank";
            link.rel = "noopener noreferrer";
        }

        buttons.appendChild(link);
    });

    container.appendChild(buttons);


    // CV Button on Home Page

    if (links.cv) {

        const heroButtons =
            document.querySelector(".hero-buttons");

        if (!document.getElementById("hero-cv")) {

            const cvButton = document.createElement("a");

            cvButton.id = "hero-cv";

            cvButton.className =
                "btn secondary contact-btn";

            cvButton.href = links.cv;

            cvButton.innerHTML =
                icons.download + " Download CV";

            cvButton.setAttribute("download", "");

            heroButtons.appendChild(cvButton);
        }
    }
}


// =======================================
// 9. Certifications & Achievements
// =======================================

async function loadCertifications() {

    const container =
        document.getElementById("certifications-container");

    try {

        const response =
            await fetch("data/certifications.json");

        if (!response.ok) {
            throw new Error("Failed to load certifications");
        }

        const certifications = await response.json();

        container.replaceChildren();

        certifications.forEach(certification => {

            const card = document.createElement("article");

            card.className = "certification-card";

            const label = document.createElement("span");

            label.className = "section-label";

            label.textContent =
                certification.type || "PROFESSIONAL CERTIFICATION";

            const title = document.createElement("h3");

            title.textContent = certification.title;

            const level = document.createElement("p");

            level.className = "certification-level";

            level.textContent =
                certification.level || "";

            const issuer = document.createElement("p");

            issuer.textContent = certification.issuer;

            const date = document.createElement("p");

            date.textContent = certification.date;

            card.append(
                label,
                title,
                level,
                issuer,
                date
            );

            if (certification.score) {

                const score = document.createElement("div");

                score.className = "stat-value";

                score.textContent = certification.score;

                card.appendChild(score);
            }

            if (certification.image) {

                const image = document.createElement("img");

                image.src = certification.image;
                image.alt = certification.title;
                image.loading = "lazy";

                card.appendChild(image);
            }

            if (certification.credentialUrl) {

                const link = document.createElement("a");

                link.href = certification.credentialUrl;

                link.textContent = "Verify Credential ↗";

                link.className = "btn secondary";
                link.target = "_blank";
                link.rel = "noopener noreferrer";

                card.appendChild(link);
            }

            container.appendChild(card);
        });

    } catch (error) {

        console.error(
            "Error loading certifications:",
            error
        );

        container.textContent =
            "Unable to load certifications.";
    }
}


// =======================================
// 10. Initialize Profile & Certifications
// =======================================

loadProfile();
loadCertifications();

// =======================================
// 11. Professional BI Case Study
// =======================================

function createProjectElement(tag, className, content) {

    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (content !== undefined) {
        element.textContent = content;
    }

    return element;
}


// =======================================
// Case Study Section
// =======================================

function createCaseSection(title) {

    const section = createProjectElement(
        "details",
        "case-section"
    );

    const heading = createProjectElement(
        "summary",
        "case-section-title",
        title
    );

    section.appendChild(heading);

    // Keep project links visible
    if (title === "Project Resources") {
        section.open = true;
    }

    return section;

}


// =======================================
// Create Professional Project Card
// =======================================

function createCaseStudy(project) {

    const card = createProjectElement(
        "article",
        "project-card case-study-card"
    );


    // ===================================
    // Project Header
    // ===================================

    const header = createProjectElement(
        "div",
        "case-header"
    );

    const category = createProjectElement(
        "span",
        "case-category",
        categoryNames[project.category] ||
        project.category
    );

    header.appendChild(category);

    if (project.status) {

        const status = createProjectElement(
            "span",
            "case-status",
            project.status
        );

        header.appendChild(status);
    }

    const title = createProjectElement(
        "h3",
        "case-title",
        project.title
    );

    const subtitle = createProjectElement(
        "p",
        "case-subtitle",
        project.subtitle || ""
    );

    const description = createProjectElement(
        "p",
        "case-description",
        project.description
    );

    card.append(
        header,
        title,
        subtitle,
        description
    );


    // ===================================
    // Business Overview
    // ===================================

    if (project.metrics?.length) {

        const section = createCaseSection(
            project.metricsTitle || "Business Overview"
        );

        const grid = createProjectElement(
            "div",
            "case-metrics"
        );

        project.metrics.forEach(metric => {

            const tile = createProjectElement(
                "div",
                "case-metric"
            );

            const value = createProjectElement(
                "strong",
                "case-metric-value",
                metric.value
            );

            const label = createProjectElement(
                "span",
                "case-metric-label",
                metric.label
            );

            tile.append(value, label);

            grid.appendChild(tile);
        });

        section.appendChild(grid);

        if (project.evaluationNote) {

            const note = createProjectElement(
                "p",
                "case-note",
                project.evaluationNote
            );

            section.appendChild(note);
        }

        card.appendChild(section);
    }

    // ===================================
    // Personal Contribution
    // ===================================

    if (project.contribution) {

        const section = createCaseSection(
            "My Contribution"
        );

        const contribution = createProjectElement(
            "p",
            "case-contribution",
            project.contribution
        );

        section.appendChild(contribution);

        card.appendChild(section);
    }
    // ===================================
    // Project Workflow
    // ===================================

    if (project.workflow?.length) {

        const section = createCaseSection(
    project.workflowTitle || "Project Workflow"
);

        const timeline = createProjectElement(
            "div",
            "case-workflow"
        );

        project.workflow.forEach((step, index) => {

            const item = createProjectElement(
                "div",
                "workflow-item"
            );

            const number = createProjectElement(
                "span",
                "workflow-number",
                String(index + 1).padStart(2, "0")
            );

            const content = createProjectElement(
                "div",
                "workflow-content"
            );

            const heading = createProjectElement(
                "h5",
                "",
                step.title
            );

            const description = createProjectElement(
                "p",
                "",
                step.description
            );

            content.append(
                heading,
                description
            );

            item.append(
                number,
                content
            );

            timeline.appendChild(item);
        });

        section.appendChild(timeline);

        card.appendChild(section);
    }


    // ===================================
    // Key Business Findings
    // ===================================

    if (project.findings?.length) {

        const section = createCaseSection(
            "Key Business Findings"
        );

        const findings = createProjectElement(
            "div",
            "case-findings"
        );

        project.findings.forEach(finding => {

            const item = createProjectElement(
                "div",
                "finding-item"
            );

            const value = createProjectElement(
                "strong",
                "finding-value",
                finding.value
            );

            const content = createProjectElement(
                "div",
                "finding-content"
            );

            const heading = createProjectElement(
                "h5",
                "",
                finding.title
            );

            const description = createProjectElement(
                "p",
                "",
                finding.description
            );

            content.append(
                heading,
                description
            );

            item.append(
                value,
                content
            );

            findings.appendChild(item);
        });

        section.appendChild(findings);

        card.appendChild(section);
    }


    // ===================================
    // Interactive Dashboard Gallery
    // ===================================

    if (project.gallery?.length) {

        const section = createCaseSection(
            "Interactive Dashboard Gallery"
        );

        const intro = createProjectElement(
            "p",
            "case-gallery-intro",
            "Explore the four Power BI report pages. Click any preview to enlarge."
        );

        const gallery = createProjectElement(
            "div",
            "case-gallery"
        );

        project.gallery.forEach((dashboard, index) => {

            const item = createProjectElement(
                "button",
                "dashboard-preview"
            );

            item.type = "button";

            item.setAttribute(
                "aria-label",
                "Enlarge " + dashboard.title
            );

            const imageWrapper = createProjectElement(
                "div",
                "dashboard-image-wrapper"
            );

            const image = document.createElement("img");

            image.src = dashboard.image;
            image.alt = dashboard.title;
            image.loading = "lazy";

            const zoom = createProjectElement(
                "span",
                "dashboard-zoom",
                "⤢"
            );

            zoom.setAttribute("aria-hidden", "true");

            imageWrapper.append(
                image,
                zoom
            );

            const content = createProjectElement(
                "div",
                "dashboard-preview-content"
            );

            const number = createProjectElement(
                "span",
                "dashboard-page-number",
                "PAGE " + String(index + 1).padStart(2, "0")
            );

            const heading = createProjectElement(
                "h5",
                "",
                dashboard.title
            );

            const description = createProjectElement(
                "p",
                "",
                dashboard.description
            );

            content.append(
                number,
                heading,
                description
            );

            item.append(
                imageWrapper,
                content
            );

            item.addEventListener("click", () => {

                openDashboardViewer(
                    project.gallery,
                    index
                );
            });

            gallery.appendChild(item);
        });

        section.append(
            intro,
            gallery
        );

        card.appendChild(section);
    }


    // ===================================
    // Technology Stack
    // ===================================

    if (project.technologies?.length) {

        const section = createCaseSection(
            "Technology Stack"
        );

        const tags = createProjectElement(
            "div",
            "tags case-tags"
        );

        project.technologies.forEach(technology => {

            const tag = createProjectElement(
                "span",
                "tag",
                technology
            );

            tags.appendChild(tag);
        });

        section.appendChild(tags);

        card.appendChild(section);
    }


    // ===================================
    // Project Resources
    // ===================================

    const resources = createCaseSection(
        "Project Resources"
    );

    const actions = createProjectElement(
        "div",
        "case-actions"
    );

    const resourceLinks = [
    {
        title: project.resourceLabel || "Explore Full Project ↗",
        url: project.details || project.github,
        className: "btn primary"
    },
    {
        title: "View Project Report ↗",
        url: project.report,
        className: "btn secondary"
    }
];

    resourceLinks.forEach(resource => {

        if (!resource.url) return;

        const link = createProjectElement(
            "a",
            resource.className,
            resource.title
        );

        link.href = resource.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        actions.appendChild(link);
    });

    resources.appendChild(actions);

    card.appendChild(resources);

    return card;
}


// =======================================
// 12. Dashboard Image Viewer
// =======================================

function openDashboardViewer(gallery, startIndex) {

    let currentIndex = startIndex;

    const previousFocus = document.activeElement;

    const previousOverflow = document.body.style.overflow;

    const viewer = createProjectElement(
        "dialog",
        "dashboard-viewer"
    );

    viewer.setAttribute(
        "aria-label",
        "Dashboard image viewer"
    );

    const panel = createProjectElement(
        "div",
        "viewer-panel"
    );


    // Viewer Header

    const header = createProjectElement(
        "div",
        "viewer-header"
    );

    const title = createProjectElement(
        "h3",
        "viewer-title"
    );

    const close = createProjectElement(
        "button",
        "viewer-close",
        "×"
    );

    close.type = "button";

    close.setAttribute(
        "aria-label",
        "Close dashboard viewer"
    );

    header.append(
        title,
        close
    );


    // Dashboard Image

    const image = document.createElement("img");

    image.className = "viewer-image";


    // Dashboard Description

    const description = createProjectElement(
        "p",
        "viewer-description"
    );


    // Navigation

    const navigation = createProjectElement(
        "div",
        "viewer-navigation"
    );

    const previous = createProjectElement(
        "button",
        "btn secondary",
        "← Previous"
    );

    const counter = createProjectElement(
        "span",
        "viewer-counter"
    );

    const next = createProjectElement(
        "button",
        "btn secondary",
        "Next →"
    );

    previous.type = "button";
    next.type = "button";

    navigation.append(
        previous,
        counter,
        next
    );

    panel.append(
        header,
        image,
        description,
        navigation
    );

    viewer.appendChild(panel);

    document.body.appendChild(viewer);


    // Update Dashboard

    function updateViewer() {

        const dashboard = gallery[currentIndex];

        title.textContent = dashboard.title;

        image.src = dashboard.image;

        image.alt = dashboard.title;

        description.textContent =
            dashboard.description || "";

        counter.textContent =
            `${currentIndex + 1} / ${gallery.length}`;
    }


    // Previous Dashboard

    previous.addEventListener("click", () => {

        currentIndex =
            (currentIndex - 1 + gallery.length) %
            gallery.length;

        updateViewer();
    });


    // Next Dashboard

    next.addEventListener("click", () => {

        currentIndex =
            (currentIndex + 1) % gallery.length;

        updateViewer();
    });


    // Close Viewer

    close.addEventListener("click", () => {

        viewer.close();
    });


    // Close When Clicking Outside

    viewer.addEventListener("click", event => {

        if (event.target === viewer) {
            viewer.close();
        }
    });


    // Keyboard Navigation

    viewer.addEventListener("keydown", event => {

        if (event.key === "ArrowLeft") {

            event.preventDefault();

            previous.click();
        }

        if (event.key === "ArrowRight") {

            event.preventDefault();

            next.click();
        }
    });


    // Restore Page After Closing

    viewer.addEventListener("close", () => {

        viewer.remove();

        document.body.style.overflow =
            previousOverflow;

        previousFocus?.focus();
    });


    // Initialize Viewer

    updateViewer();

    viewer.showModal();

    document.body.style.overflow = "hidden";

    close.focus();
}

// Track CV downloads
document.addEventListener('click', function (event) {
    const link = event.target.closest('a[href]');

    if (link &&
        /Mohammed_Alharbi_CV.*\.pdf$/i.test(link.pathname) &&
        typeof gtag === 'function') {

        gtag('event', 'cv_download');
    }
});