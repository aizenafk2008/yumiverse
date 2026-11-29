document.addEventListener("DOMContentLoaded", async () => {

    // =====================================
    // ELEMENTS
    // =====================================

    const recipeGrid = document.getElementById("recipeGrid");
    const searchInput = document.getElementById("searchInput");
    const filterButtons = document.getElementById("filterButtons");
    const favoritesFilter = document.getElementById("favoritesFilter");
    const themeToggle = document.getElementById("themeToggle");

    let recipes = [];
    let activeFilter = "all";
    let showFavoritesOnly = false;

    const FAVORITES_KEY = "yumiverseFavorites";

    let favorites = JSON.parse(
        localStorage.getItem(FAVORITES_KEY) || "[]"
    );


    // =====================================
    // LOAD RECIPES
    // =====================================

    try {

        const response = await fetch("recipes.json");

        if (!response.ok) {
            throw new Error("Could not load recipes.json");
        }

        recipes = await response.json();

        createCategoryButtons();
        displayRecipes();

    } catch (error) {

        console.error(error);

        recipeGrid.innerHTML = `
            <p class="no-results">
                Recipes could not be loaded.
                Please check your website deployment.
            </p>
        `;

    }


    // =====================================
    // CREATE CATEGORY BUTTONS
    // =====================================

    function createCategoryButtons() {

        const categories = [
            ...new Set(
                recipes.map(recipe => recipe.category)
            )
        ];

        categories.forEach(category => {

            const button = document.createElement("button");

            button.className = "filter-btn";
            button.dataset.filter = category.toLowerCase();
            button.textContent = category;

            button.addEventListener("click", () => {

                activeFilter = category.toLowerCase();
                showFavoritesOnly = false;

                updateActiveButtons();
                displayRecipes();

            });

            filterButtons.insertBefore(
                button,
                favoritesFilter
            );

        });

    }


    // =====================================
    // DISPLAY RECIPE CARDS
    // =====================================

    function displayRecipes() {

        recipeGrid.innerHTML = "";

        const searchTerm = searchInput.value.toLowerCase();

        const filteredRecipes = recipes.filter(recipe => {

            const matchesSearch = [

                recipe.title,
                recipe.description,
                recipe.location,
                recipe.category

            ].some(value =>
                (value || "").toLowerCase().includes(searchTerm)
            );

            const matchesCategory =
                activeFilter === "all" ||
                recipe.category.toLowerCase() === activeFilter;

            const matchesFavorites =
                !showFavoritesOnly ||
                favorites.includes(recipe.url);

            return (
                matchesSearch &&
                matchesCategory &&
                matchesFavorites
            );

        });


        if (filteredRecipes.length === 0) {

            recipeGrid.innerHTML = `
                <p class="no-results">
                    No recipes found. Try another search!
                </p>
            `;

            return;

        }


        filteredRecipes.forEach(recipe => {

            const recipeCard = document.createElement("div");
            recipeCard.className = "recipe-card";


            // IMAGE SECTION

            const imageContainer = document.createElement("div");
            imageContainer.className = "card-image";

            const image = document.createElement("img");

            image.src = recipe.image;
            image.alt = recipe.title;
            image.loading = "lazy";

            const categoryBadge = document.createElement("span");

            categoryBadge.className = "category-badge";
            categoryBadge.textContent = recipe.category;


            // FAVOURITE BUTTON

            const favoriteButton = document.createElement("button");

            favoriteButton.className = "favorite-btn";

            favoriteButton.textContent =
                favorites.includes(recipe.url) ? "❤️" : "🤍";

            favoriteButton.setAttribute(
                "aria-label",
                "Add to favourites"
            );

            favoriteButton.addEventListener("click", () => {

                if (favorites.includes(recipe.url)) {

                    favorites = favorites.filter(
                        item => item !== recipe.url
                    );

                } else {

                    favorites.push(recipe.url);

                }

                localStorage.setItem(
                    FAVORITES_KEY,
                    JSON.stringify(favorites)
                );

                displayRecipes();

            });


            imageContainer.appendChild(image);
            imageContainer.appendChild(categoryBadge);
            imageContainer.appendChild(favoriteButton);


            // CARD CONTENT

            const cardContent = document.createElement("div");
            cardContent.className = "card-content";

            const title = document.createElement("h3");
            title.textContent = recipe.title;

            const description = document.createElement("p");
            description.textContent = recipe.description;

            const recipeMeta = document.createElement("div");
            recipeMeta.className = "recipe-meta";

            const time = document.createElement("span");
            time.textContent = "⏱ " + recipe.time;

            const location = document.createElement("span");
            location.textContent = "📍 " + recipe.location;

            const recipeLink = document.createElement("a");

            recipeLink.className = "view-recipe";

            // IMPORTANT: Do not encode the URL again.
            recipeLink.href = recipe.url;

            recipeLink.textContent = "View Recipe →";

            recipeMeta.appendChild(time);
            recipeMeta.appendChild(location);

            cardContent.appendChild(title);
            cardContent.appendChild(description);
            cardContent.appendChild(recipeMeta);
            cardContent.appendChild(recipeLink);


            // COMPLETE CARD

            recipeCard.appendChild(imageContainer);
            recipeCard.appendChild(cardContent);

            recipeGrid.appendChild(recipeCard);

        });


        observeRecipeCards();

    }


    // =====================================
    // SEARCH
    // =====================================

    searchInput.addEventListener("input", () => {
        displayRecipes();
    });


    // =====================================
    // ALL RECIPES BUTTON
    // =====================================

    filterButtons
        .querySelector('[data-filter="all"]')
        .addEventListener("click", () => {

            activeFilter = "all";
            showFavoritesOnly = false;

            updateActiveButtons();
            displayRecipes();

        });


    // =====================================
    // FAVOURITES FILTER
    // =====================================

    favoritesFilter.addEventListener("click", () => {

        showFavoritesOnly = !showFavoritesOnly;
        activeFilter = "all";

        updateActiveButtons();
        displayRecipes();

    });


    // =====================================
    // UPDATE ACTIVE BUTTONS
    // =====================================

    function updateActiveButtons() {

        document.querySelectorAll(".filter-btn").forEach(button => {
            button.classList.remove("active");
        });

        if (showFavoritesOnly) {

            favoritesFilter.classList.add("active");

        } else {

            const activeButton = filterButtons.querySelector(
                `[data-filter="${activeFilter}"]`
            );

            if (activeButton) {
                activeButton.classList.add("active");
            }

        }

    }


    // =====================================
    // DARK MODE
    // =====================================

    const savedTheme = localStorage.getItem("yumiverseTheme");

    if (savedTheme === "dark") {
        document.body.classList.add("dark-mode");
    }

    if (themeToggle) {

        themeToggle.addEventListener("click", () => {

            document.body.classList.toggle("dark-mode");

            const currentTheme =
                document.body.classList.contains("dark-mode")
                    ? "dark"
                    : "light";

            localStorage.setItem(
                "yumiverseTheme",
                currentTheme
            );

        });

    }


    // =====================================
    // SCROLL REVEAL
    // =====================================

    function observeRecipeCards() {

        const cards = document.querySelectorAll(".recipe-card");

        const observer = new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);

                }

            });

        }, {
            threshold: 0.1
        });

        cards.forEach(card => observer.observe(card));

    }


    // =====================================
    // BACK TO TOP
    // =====================================

    const backToTop = document.createElement("button");

    backToTop.id = "backToTop";
    backToTop.textContent = "↑";

    backToTop.setAttribute(
        "aria-label",
        "Back to top"
    );

    document.body.appendChild(backToTop);

    window.addEventListener("scroll", () => {

        if (window.scrollY > 400) {
            backToTop.classList.add("show");
        } else {
            backToTop.classList.remove("show");
        }

    });

    backToTop.addEventListener("click", () => {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });


    // =====================================
    // ABOUT SECTION REVEAL
    // =====================================

    const revealElements = document.querySelectorAll(
        ".section-heading, .about-content"
    );

    const revealObserver = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.classList.add("visible");
                revealObserver.unobserve(entry.target);

            }

        });

    });

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });

});
