/* =========================================
   YUMIVERSE - INGREDIENT CHECKLIST SYSTEM
   Features:
   1. Interactive checkboxes
   2. Progress tracker
   3. Local storage
   4. Reset checklist
   5. Show remaining ingredients
   ========================================= */


document.addEventListener("DOMContentLoaded", function () {

  const ingredientSection = document.querySelector(".ingredients");

  // Stop if the page doesn't have ingredients
  if (!ingredientSection) return;


  // Unique storage for each recipe
  const storageKey = "yumiverse-checklist-" + window.location.pathname;


  // Load previously saved ingredients
  let savedIngredients = JSON.parse(
    localStorage.getItem(storageKey) || "{}"
  );


  // Find all ingredient lists
  const ingredientItems = ingredientSection.querySelectorAll("li");

  const totalIngredients = ingredientItems.length;

  let showRemainingOnly = false;


  /* =====================================
     CREATE CHECKLIST INTERFACE
     ===================================== */

  const checklistPanel = document.createElement("div");

  checklistPanel.className = "checklist-panel";

  checklistPanel.innerHTML = `

    <div class="checklist-header">

      <div>
        <h3>🛒 Ingredient Checklist</h3>
        <p>Keep track of everything you need!</p>
      </div>

      <span class="checklist-icon">✓</span>

    </div>


    <div class="progress-information">

      <span>Your Ingredient Progress</span>

      <strong id="progressText">
        0 / ${totalIngredients} collected
      </strong>

    </div>


    <div class="progress-track">

      <div class="progress-fill" id="progressFill"></div>

    </div>


    <div class="progress-percentage" id="progressPercentage">
      0% completed
    </div>


    <div class="checklist-actions">

      <button id="remainingButton" type="button">
        Show Remaining
      </button>

      <button id="resetChecklist" type="button">
        ↻ Reset Checklist
      </button>

    </div>

  `;


  // Insert checklist after Ingredients heading
  const ingredientsHeading = ingredientSection.querySelector("h2");

  ingredientsHeading.after(checklistPanel);



  /* =====================================
     CONVERT INGREDIENTS INTO CHECKBOXES
     ===================================== */

  ingredientItems.forEach(function (item, index) {

    const ingredientText = item.textContent.trim();

    const isChecked = savedIngredients[index] === true;


    // Create checkbox
    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";

    checkbox.className = "ingredient-checkbox";

    checkbox.checked = isChecked;

    checkbox.id = "ingredient-" + index;


    // Create label
    const label = document.createElement("label");

    label.className = "ingredient-label";

    label.htmlFor = checkbox.id;

    label.textContent = ingredientText;


    // Clear original list item
    item.textContent = "";

    item.appendChild(checkbox);

    item.appendChild(label);


    // Restore checked appearance
    if (isChecked) {

      item.classList.add("ingredient-checked");

    }


    // Checkbox event
    checkbox.addEventListener("change", function () {

      savedIngredients[index] = checkbox.checked;


      // Update appearance
      item.classList.toggle(
        "ingredient-checked",
        checkbox.checked
      );


      // Save progress
      localStorage.setItem(
        storageKey,
        JSON.stringify(savedIngredients)
      );


      updateProgress();

    });

  });



  /* =====================================
     UPDATE PROGRESS BAR
     ===================================== */

  function updateProgress() {

    const checkedCount = ingredientSection.querySelectorAll(
      ".ingredient-checkbox:checked"
    ).length;


    const percentage = totalIngredients > 0
      ? Math.round((checkedCount / totalIngredients) * 100)
      : 0;


    document.getElementById("progressText").textContent =
      checkedCount + " / " + totalIngredients + " collected";


    document.getElementById("progressFill").style.width =
      percentage + "%";


    document.getElementById("progressPercentage").textContent =
      percentage + "% completed";


    // Completion message
    if (percentage === 100 && totalIngredients > 0) {

      document.getElementById("progressPercentage").textContent =
        "🎉 All ingredients collected! You're ready to cook!";

    }


    // Update remaining filter
    updateRemainingFilter();

  }



  /* =====================================
     SHOW REMAINING INGREDIENTS
     ===================================== */

  const remainingButton = document.getElementById("remainingButton");


  function updateRemainingFilter() {

    ingredientItems.forEach(function (item) {

      const checkbox = item.querySelector("input");


      if (showRemainingOnly && checkbox.checked) {

        item.classList.add("ingredient-hidden");

      } else {

        item.classList.remove("ingredient-hidden");

      }

    });


    remainingButton.textContent = showRemainingOnly
      ? "Show All Ingredients"
      : "Show Remaining";

  }


  remainingButton.addEventListener("click", function () {

    showRemainingOnly = !showRemainingOnly;

    updateRemainingFilter();

  });



  /* =====================================
     RESET CHECKLIST
     ===================================== */

  const resetButton = document.getElementById("resetChecklist");


  resetButton.addEventListener("click", function () {

    const confirmed = confirm(
      "Are you sure you want to reset all ingredient progress?"
    );


    if (!confirmed) return;


    // Clear saved progress
    savedIngredients = {};

    localStorage.removeItem(storageKey);


    // Uncheck all ingredients
    ingredientItems.forEach(function (item) {

      const checkbox = item.querySelector("input");

      checkbox.checked = false;

      item.classList.remove("ingredient-checked");

    });


    // Return to full ingredient list
    showRemainingOnly = false;

    updateRemainingFilter();

    updateProgress();

  });



  /* =====================================
     INITIALISE CHECKLIST
     ===================================== */

  updateProgress();

});