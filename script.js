/* ==========================================
   POSTORA - FINAL JAVASCRIPT
   API + ASYNC/AWAIT + ERROR HANDLING
   SEARCH + FILTER + COMMENTS + ANIMATIONS
========================================== */

"use strict";


/* ==========================================
   1. API CONFIGURATION
========================================== */

const API_URL =
    "https://jsonplaceholder.typicode.com/posts";

const COMMENTS_URL =
    "https://jsonplaceholder.typicode.com/posts";


/* ==========================================
   2. HTML ELEMENTS
========================================== */

const postsContainer =
    document.getElementById("postsContainer");

const loading =
    document.getElementById("loading");

const errorBox =
    document.getElementById("errorBox");

const errorMessage =
    document.getElementById("errorMessage");

const postCount =
    document.getElementById("postCount");

const refreshBtn =
    document.getElementById("refreshBtn");

const retryBtn =
    document.getElementById("retryBtn");

const searchInput =
    document.getElementById("searchInput");

const clearSearch =
    document.getElementById("clearSearch");

const filterButtons =
    document.getElementById("filterButtons");

const scrollProgress =
    document.getElementById("scrollProgress");


/* COMMENTS ELEMENTS */

const commentsSection =
    document.getElementById("commentsSection");

const commentsContainer =
    document.getElementById("commentsContainer");

const commentsLoading =
    document.getElementById("commentsLoading");

const commentsError =
    document.getElementById("commentsError");

const commentsErrorMessage =
    document.getElementById("commentsErrorMessage");

const selectedPostTitle =
    document.getElementById("selectedPostTitle");

const closeComments =
    document.getElementById("closeComments");

const commentsRetryBtn =
    document.getElementById("commentsRetryBtn");


/* MOBILE MENU */

const menuToggle =
    document.getElementById("menuToggle");

const navLinks =
    document.getElementById("navLinks");


/* ==========================================
   3. GLOBAL VARIABLES
========================================== */

let allPosts = [];

let selectedPost = null;

let activeFilter = "all";

let searchTerm = "";

let postsController = null;

let commentsController = null;

let commentsRequestNumber = 0;


/* ==========================================
   4. FIXED IMAGE COLLECTION
   Stable URLs for browser caching
========================================== */

const postImages = [
    "photo-1499750310107-5fef28a66643",
    "photo-1455390582262-044cdead277a",
    "photo-1497366754035-f200968a6e72",
    "photo-1456324504439-367cee3b3c32",
    "photo-1516321318423-f06f85e504b3",
    "photo-1507842217343-583bb7270b66",
    "photo-1497366216548-37526070297c",
    "photo-1517842645767-c639042777db",
    "photo-1455390582262-044cdead277a",
    "photo-1497366811353-6870744d04b2",
    "photo-1506784983877-45594efa4cbe",
    "photo-1456513080510-7bf3a84b82f8"
];


/* ==========================================
   5. HELPER FUNCTIONS
========================================== */

function hide(element) {

    element.classList.add("hidden");

}


function show(element) {

    element.classList.remove("hidden");

}


function createElement(tag, className, text) {

    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;

}


/* ==========================================
   6. LOADING STATE
========================================== */

function showLoading() {

    show(loading);

    hide(errorBox);

    postsContainer.innerHTML = "";

    postCount.textContent = "Loading stories...";

}


/* ==========================================
   7. ERROR HANDLING
========================================== */

function showError(message) {

    errorMessage.textContent = message;

    show(errorBox);

    postCount.textContent = "Unable to load stories";

}


/* ==========================================
   8. FETCH POSTS
   async / await / try / catch / finally
========================================== */

async function fetchPosts() {

    if (postsController) {

        postsController.abort();

    }

    postsController = new AbortController();

    const controller = postsController;

    showLoading();

    try {

        const response = await fetch(API_URL, {
            signal: controller.signal
        });

        if (!response.ok) {

            throw new Error(
                `HTTP Error: ${response.status}`
            );

        }

        const posts = await response.json();

        if (!Array.isArray(posts)) {

            throw new Error("Invalid API response.");

        }

        if (controller !== postsController) {
            return;
        }

        allPosts = posts;

        renderFilteredPosts();

    }

    catch (error) {

        if (error.name === "AbortError") {
            return;
        }

        console.error("Posts Fetch Error:", error);

        showError(
            "We could not connect to the server. Please check your internet and try again."
        );

    }

    finally {

        if (controller === postsController) {

            hide(loading);

            postsController = null;

        }

    }

}


/* ==========================================
   9. IMAGE LOADING
========================================== */

function createPostImage(index) {

    const image = document.createElement("img");

    const imageId =
        postImages[index % postImages.length];

    image.src =
        `https://images.unsplash.com/${imageId}?auto=format&fit=crop&w=850&q=85`;

    image.alt = "Postora editorial story";

    image.loading = index < 3
        ? "eager"
        : "lazy";

    image.decoding = "async";

    image.onerror = function () {

        this.onerror = null;

        this.style.opacity = "0";

        this.parentElement.classList.add(
            "image-unavailable"
        );

    };

    return image;

}


/* ==========================================
   10. RENDER POSTS
========================================== */

function displayPosts(posts) {

    postsContainer.innerHTML = "";

    if (posts.length === 0) {

        const empty = createElement(
            "p",
            "empty-state",
            "No stories found. Try another search."
        );

        postsContainer.appendChild(empty);

        return;

    }

    const fragment =
        document.createDocumentFragment();

    posts.forEach((post, index) => {

        const originalIndex =
            allPosts.findIndex(
                item => item.id === post.id
            );

        /* CARD */

        const card = createElement(
            "article",
            "post-card"
        );

        card.tabIndex = 0;

        card.setAttribute("role", "button");

        card.setAttribute(
            "aria-label",
            `Open discussion for ${post.title}`
        );

        card.style.animationDelay =
            `${Math.min(index * 60, 600)}ms`;


        /* IMAGE AREA */

        const imageArea = createElement(
            "div",
            "post-image"
        );

        const image =
            createPostImage(originalIndex);

        const imageLabel = createElement(
            "span",
            "image-label",
            "POSTORA JOURNAL"
        );

        imageArea.append(image, imageLabel);


        /* CONTENT */

        const content = createElement(
            "div",
            "post-content"
        );

        const number = createElement(
            "span",
            "post-number",
            `STORY ${String(post.id).padStart(2, "0")}`
        );

        const title = createElement(
            "h3",
            "",
            post.title
        );

        const excerpt =
            post.body.length > 135
                ? post.body.substring(0, 135).trim() + "..."
                : post.body;

        const description = createElement(
            "p",
            "",
            excerpt
        );

        const readMore = createElement(
            "span",
            "read-more",
            "Read discussion →"
        );

        content.append(
            number,
            title,
            description,
            readMore
        );

        card.append(imageArea, content);


        /* CLICK EVENT */

        function openPost() {

            fetchComments(post.id, post.title);

        }

        card.addEventListener("click", openPost);

        card.addEventListener("keydown", event => {

            if (
                event.key === "Enter" ||
                event.key === " "
            ) {

                event.preventDefault();

                openPost();

            }

        });

        fragment.appendChild(card);

    });

    postsContainer.appendChild(fragment);

}


/* ==========================================
   11. SEARCH AND FILTER
========================================== */

function renderFilteredPosts() {

    let filteredPosts = [...allPosts];

    /* CATEGORY FILTER */

    if (activeFilter !== "all") {

        const userId = Number(activeFilter);

        filteredPosts = filteredPosts.filter(
            post => post.userId === userId
        );

    }

    /* SEARCH FILTER */

    if (searchTerm.trim() !== "") {

        const query = searchTerm
            .toLowerCase()
            .trim();

        filteredPosts = filteredPosts.filter(post => {

            return (
                post.title.toLowerCase().includes(query) ||
                post.body.toLowerCase().includes(query)
            );

        });

    }

    displayPosts(filteredPosts);

    postCount.textContent =
        `${filteredPosts.length} of ${allPosts.length} stories`;

}


/* SEARCH INPUT */

searchInput.addEventListener("input", () => {

    searchTerm = searchInput.value;

    renderFilteredPosts();

});


/* CLEAR SEARCH */

clearSearch.addEventListener("click", () => {

    searchInput.value = "";

    searchTerm = "";

    renderFilteredPosts();

});


/* FILTER BUTTONS */

filterButtons.addEventListener("click", event => {

    const button =
        event.target.closest(".filter-btn");

    if (!button) {
        return;
    }

    activeFilter =
        button.dataset.filter;

    filterButtons
        .querySelectorAll(".filter-btn")
        .forEach(btn => {

            btn.classList.remove("active");

        });

    button.classList.add("active");

    renderFilteredPosts();

});


/* ==========================================
   12. FETCH COMMENTS
========================================== */

async function fetchComments(postId, postTitle) {

    selectedPost = {
        id: postId,
        title: postTitle
    };

    const requestNumber =
        ++commentsRequestNumber;

    if (commentsController) {

        commentsController.abort();

    }

    commentsController = new AbortController();

    const controller = commentsController;

    show(commentsSection);

    hide(commentsError);

    show(commentsLoading);

    commentsContainer.innerHTML = "";

    selectedPostTitle.textContent =
        `Discussion for: ${postTitle}`;

    commentsSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    try {

        const response = await fetch(
            `${COMMENTS_URL}/${postId}/comments`,
            {
                signal: controller.signal
            }
        );

        if (!response.ok) {

            throw new Error(
                `HTTP Error: ${response.status}`
            );

        }

        const comments = await response.json();

        if (!Array.isArray(comments)) {

            throw new Error("Invalid comments data.");

        }

        if (
            requestNumber !== commentsRequestNumber
        ) {
            return;
        }

        displayComments(comments);

    }

    catch (error) {

        if (error.name === "AbortError") {
            return;
        }

        console.error("Comments Error:", error);

        if (
            requestNumber === commentsRequestNumber
        ) {

            commentsErrorMessage.textContent =
                "Unable to load reader discussions. Please try again.";

            show(commentsError);

        }

    }

    finally {

        if (
            requestNumber === commentsRequestNumber
        ) {

            hide(commentsLoading);

            commentsController = null;

        }

    }

}


/* ==========================================
   13. DISPLAY COMMENTS
========================================== */

function displayComments(comments) {

    commentsContainer.innerHTML = "";

    if (!comments.length) {

        commentsContainer.appendChild(
            createElement(
                "p",
                "empty-state",
                "No comments are available."
            )
        );

        return;

    }

    const fragment =
        document.createDocumentFragment();

    comments.forEach((comment, index) => {

        const card = createElement(
            "article",
            "comment-card"
        );

        card.style.animationDelay =
            `${Math.min(index * 45, 450)}ms`;

        const name = createElement(
            "h4",
            "",
            comment.name
        );

        const email = createElement(
            "div",
            "comment-email",
            comment.email
        );

        const body = createElement(
            "p",
            "",
            comment.body
        );

        card.append(name, email, body);

        fragment.appendChild(card);

    });

    commentsContainer.appendChild(fragment);

}


/* ==========================================
   14. REFRESH AND RETRY POSTS
========================================== */

refreshBtn.addEventListener("click", () => {

    fetchPosts();

});


retryBtn.addEventListener("click", () => {

    fetchPosts();

});


/* ==========================================
   15. RETRY COMMENTS
========================================== */

commentsRetryBtn.addEventListener(
    "click",
    () => {

        if (!selectedPost) {
            return;
        }

        fetchComments(
            selectedPost.id,
            selectedPost.title
        );

    }
);


/* ==========================================
   16. CLOSE COMMENTS
========================================== */

closeComments.addEventListener("click", () => {

    commentsRequestNumber++;

    if (commentsController) {

        commentsController.abort();

        commentsController = null;

    }

    selectedPost = null;

    commentsContainer.innerHTML = "";

    hide(commentsLoading);

    hide(commentsError);

    hide(commentsSection);

});


/* ==========================================
   17. MOBILE NAVIGATION
========================================== */

menuToggle.addEventListener("click", () => {

    const isOpen =
        navLinks.classList.toggle("open");

    menuToggle.classList.toggle("active");

    menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
    );

});


/* CLOSE MENU AFTER CLICK */

navLinks.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {

        navLinks.classList.remove("open");

        menuToggle.classList.remove("active");

        menuToggle.setAttribute(
            "aria-expanded",
            "false"
        );

    });

});


/* ==========================================
   18. SCROLL PROGRESS
========================================== */

function updateProgress() {

    const scrollHeight =
        document.documentElement.scrollHeight -
        window.innerHeight;

    const progress = scrollHeight > 0
        ? (window.scrollY / scrollHeight) * 100
        : 0;

    scrollProgress.style.width =
        `${Math.min(progress, 100)}%`;

}

window.addEventListener(
    "scroll",
    updateProgress,
    { passive: true }
);

window.addEventListener(
    "resize",
    updateProgress
);


/* ==========================================
   19. SCROLL REVEAL ANIMATION
========================================== */

const revealElements =
    document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {

    const revealObserver =
        new IntersectionObserver(
            (entries, observer) => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add(
                            "visible"
                        );

                        observer.unobserve(
                            entry.target
                        );

                    }

                });

            },
            {
                threshold: 0.12
            }
        );

    revealElements.forEach(element => {

        revealObserver.observe(element);

    });

} else {

    revealElements.forEach(element => {

        element.classList.add("visible");

    });

}


/* ==========================================
   20. SMOOTH SECTION NAVIGATION
========================================== */

document.querySelectorAll(
    'a[href^="#"]'
).forEach(link => {

    link.addEventListener("click", event => {

        const targetId =
            link.getAttribute("href");

        const target =
            document.querySelector(targetId);

        if (target) {

            event.preventDefault();

            target.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        }

    });

});


/* ==========================================
   21. START WEBSITE
========================================== */

fetchPosts();

updateProgress();

console.log(
    "Postora is ready. All interactive features initialized."
);
