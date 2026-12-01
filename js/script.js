// Source: jQuery ready event - OpenJS Foundation (n.d.-a)
$(document).ready(function () {

  // FEATURE 1: STAR RATINGS
  // from HTML, <span class="stars" data-rating="4.5"></span> allows code to 
  // read that number and fills in the star symbols accordingly
  // Source: data attributes (MDN contributors, 2025b)

 
  //Loop through every star box on the page and fills the star symbols.
  $(".stars").each(function () {

    //reads the rating number from the HTML file
    var rating = $(this).data("rating");

    // Math.round rounds to the nearest whole number/star.
    var fullStars = Math.round(rating);

    // starts empty and adds one star at a time.
    var starText = "";

    // A "for loop" repeating 5 times, starting at 1 and goes up by 1 each time until it reaches 5.
    for (var i = 1; i <= 5; i++) {

      if (i <= fullStars) {
        starText = starText + "★";   
      } else {
        starText = starText + "☆";  
      }
    }

    // displays the star total on the page.
    $(this).text(starText);
  });

     // FEATURE 2: BASKET PANEL
  var basket = new Map();
  var basketPanel = document.getElementById("basket-panel");

  // Read the two parts of the price and return a number, such as 22.68.
  function getPrice(card) {
    var dollars = $(card).find(".price-dollars").text().trim();
    var cents = $(card).find(".price-cents").text().trim();
    return Number(dollars + "." + cents);
  }

  function updateBasket() {
    var count = 0;
    var subtotal = 0;
    var list = $("#basket-items").empty();

    basket.forEach(function (quantity, card) {
      var name = $(card).find(".product-title").text().trim();
      var row = $("<li>");

      count += quantity;
      subtotal += getPrice(card) * quantity;

      row.append($("<span>").text(name + " × " + quantity + " "));
      row.append(
        $("<button>", { type: "button" })
          .text("Remove one")
          .attr("aria-label", "Remove one " + name)
          .on("click", function () {
            if (quantity === 1) {
              basket.delete(card);
            } else {
              basket.set(card, quantity - 1);
            }

            $(card).find(".item-feedback").text("");
            updateBasket();
            $("#basket-close").trigger("focus");
          })
      );

      list.append(row);
    });

    $("#basket-count").text(count);
    $("#basket-empty").prop("hidden", count > 0);
    $("#basket-total").text(count ? "Subtotal: $" + subtotal.toFixed(2) : "");
  }

  $("#basket-open").on("click", function () {
    basketPanel.showModal();
  });

  $("#basket-close").on("click", function () {
    basketPanel.close();
  });

  $(basketPanel).on("close", function () {
    $("#basket-open").trigger("focus");
  });

  $(".add-to-basket").on("click", function () {
    var card = $(this).closest(".product-card").get(0);
    var name = $(card).find(".product-title").text().trim();

    basket.set(card, (basket.get(card) || 0) + 1);
    updateBasket();
    $(card).find(".item-feedback").text(name + " added to basket.");
  });

  // FEATURES 3 AND 4: SEARCH, FILTERS AND CATEGORY CIRCLES
  var searchWord = "";
  var selectedCategory = "";

  // Remember each card's original row so it can be restored later.
  var products = $(".product-card").get().map(function (card) {
    return {
      card: card,
      originalRow: card.parentElement
    };
  });

  function getSearchText(card) {
    var keywords = $(card).attr("data-name") || "";
    var title = $(card).find(".product-title").text();
    return (keywords + " " + title).toLowerCase();
  }

  function updateProducts() {
    var maxPrice = $("#price-filter").val();
    var minRating = $("#rating-filter").val();
    var sortOrder = $("#sort-products").val();
    var filtersActive = Boolean(selectedCategory || maxPrice || minRating || sortOrder);
    var usingResultsGrid = Boolean(searchWord || filtersActive);
    var grid = $("#filtered-grid");

    var matches = products.filter(function (product) {
      var card = product.card;
      var category = $(card).attr("data-category");
      var rating = Number($(card).find(".stars").attr("data-rating"));

      return getSearchText(card).includes(searchWord.toLowerCase()) &&
        (!selectedCategory || category === selectedCategory) &&
        (!maxPrice || getPrice(card) <= Number(maxPrice)) &&
        (!minRating || rating >= Number(minRating));
    });

    if (sortOrder === "price-asc") {
      matches.sort(function (a, b) {
        return getPrice(a.card) - getPrice(b.card);
      });
    } else if (sortOrder === "price-desc") {
      matches.sort(function (a, b) {
        return getPrice(b.card) - getPrice(a.card);
      });
    } else if (sortOrder === "rating") {
      matches.sort(function (a, b) {
        var aRating = Number($(a.card).find(".stars").attr("data-rating"));
        var bRating = Number($(b.card).find(".stars").attr("data-rating"));
        return bRating - aRating;
      });
    }

    // Move the existing cards, preserving their Add to basket handlers.
    products.forEach(function (product) {
      product.originalRow.appendChild(product.card);
    });

    if (usingResultsGrid) {
      matches.forEach(function (product) {
        grid.append(product.card);
      });
    }

    $("#best-sellers, #top-rated").toggle(!usingResultsGrid);
    grid.prop("hidden", !usingResultsGrid).toggle(usingResultsGrid);

    var message = matches.length + (matches.length === 1 ? " result" : " results");

    if (selectedCategory && matches.length === 0 && !searchWord && !maxPrice && !minRating) {
      message = "No products available in " + selectedCategory + ".";
    } else if (matches.length === 0) {
      message = "No matching products. Try another keyword or reset the filters.";
    } else {
      if (searchWord) message += ' for "' + searchWord + '"';
      if (selectedCategory) message += " in " + selectedCategory;
    }

    $("#result-status").text(message);
    $("#clear-search").prop("hidden", !searchWord);
    $("#reset-filters").prop("hidden", !filtersActive);

    $("#categories .category-item").each(function () {
      var selected = $(this).attr("data-category") === selectedCategory;
      $(this).find(".category-circle").toggleClass("selected", selected);

      if (selected) {
        $(this).attr("aria-current", "true");
      } else {
        $(this).removeAttr("aria-current");
      }
    });
  }

  function clearSuggestions() {
    $("#suggestions").empty().prop("hidden", true);
  }

  function clearSearchError() {
    $("#search-error").text("").prop("hidden", true);
    $("#search-input").removeAttr("aria-invalid");
  }

  $("#search-form").on("submit", function (event) {
    event.preventDefault();

    searchWord = $("#search-input").val().trim();
    clearSuggestions();
    clearSearchError();
    updateProducts();

    if (!searchWord) {
      $("#search-error").text("Enter a product name to search.").prop("hidden", false);
      $("#search-input").attr("aria-invalid", "true").trigger("focus");
    }
  });

  $("#search-input").on("input", function () {
    var typed = $(this).val().trim().toLowerCase();
    var suggestions = $("#suggestions");

    clearSuggestions();
    clearSearchError();

    if (!typed) {
      searchWord = "";
      updateProducts();
      return;
    }

    products.filter(function (product) {
      return getSearchText(product.card).includes(typed);
    }).slice(0, 5).forEach(function (product) {
      var name = $(product.card).find(".product-title").text().trim();
      var button = $("<button>", { type: "button" }).text(name);

      button.on("click", function () {
        $("#search-input").val(name).trigger("focus");
        $("#search-form").trigger("submit");
      });

      suggestions.append($("<li>").append(button));
    });

    suggestions.prop("hidden", suggestions.children().length === 0);
  });

  $("#search-form").on("keydown", function (event) {
    if (event.key === "Escape" && !$("#suggestions").prop("hidden")) {
      event.preventDefault();
      clearSuggestions();
      $("#search-input").trigger("focus");
    }
  });

  $(document).on("click", function (event) {
    if (!$(event.target).closest("#search-form").length) {
      clearSuggestions();
    }
  });

  $("#clear-search").on("click", function () {
    $("#search-input").val("");
    searchWord = "";
    clearSearchError();
    clearSuggestions();
    updateProducts();
    $("#search-input").trigger("focus");
  });

  $("#price-filter, #rating-filter, #sort-products").on("change", updateProducts);

  function resetProductFilters() {
    selectedCategory = "";
    $("#price-filter, #rating-filter, #sort-products").val("");
  }

  $("#reset-filters").on("click", function () {
    resetProductFilters();
    updateProducts();
    $("#price-filter").trigger("focus");
  });

  $("#categories .category-item").on("click", function (event) {
    event.preventDefault();

    // Start each category with a clean search and no price or rating filters.
    var nextCategory = $(this).attr("data-category");
    var alreadySelected = selectedCategory === nextCategory;

    resetProductFilters();
    selectedCategory = alreadySelected ? "" : nextCategory;
    searchWord = "";
    $("#search-input").val("");
    clearSearchError();
    clearSuggestions();
    updateProducts();

    document.getElementById("products").focus();
  });

  updateProducts();

  // Feature 5: MISSING PICTURES
  // // If a picture fails to load,it hides the broken-image icon for cleanliness

  // The "error" event fires when an image fails to load.
  $("img").on("error", function () {
    $(this).css("visibility", "hidden");   
  });
 
  // Feature 6: STOP PLACEHOLDER LINKS FROM JUMPING
  // Stops placeholder "#" links from jumping to the top of the page when clicked
  // [href="#"] means "any element whose href attribute is exactly #".
  $('a[href="#"]').click(function (event) {
    event.preventDefault();
  });

 // Feature 7: mobile menu
  var smallScreen = window.matchMedia("(max-width: 650px)");

  function setMenu(open) {
    $("#menu-toggle").toggle(smallScreen.matches);
    $("#menu-toggle").attr("aria-expanded", String(smallScreen.matches && open));
    $("#site-nav").toggle(!smallScreen.matches || open);
  }

  setMenu(false);

  smallScreen.addEventListener("change", function () {
    setMenu(false);
  });

  $("#menu-toggle").on("click", function () {
    var isOpen = $(this).attr("aria-expanded") === "true";
    setMenu(!isOpen);
  });

  $("#site-nav a").on("click", function () {
    // Shows the original product sections before jumping to them
    if (this.hash === "#best-sellers" || this.hash === "#top-rated") {
      searchWord = "";
      $("#search-input").val("");
      resetProductFilters();
      clearSearchError();
      clearSuggestions();
      updateProducts();
    }

    var destination = document.getElementById(this.hash.slice(1));
    setMenu(false);

    if (destination) {
      destination.tabIndex = -1;
      destination.focus({ preventScroll: true });
    }
  });

  // Feature 8: enquiry form validation
  $("#enquiry-form").on("submit", function (event) {
    event.preventDefault();

    var email = document.getElementById("enquiry-email");
    var question = document.getElementById("enquiry-message");
    var message = question.value.trim();

    email.value = email.value.trim();

    var invalidEmail = !email.validity.valid;
    var emptyQuestion = !message;

    $("#email-error")
      .text(invalidEmail ? "Enter a valid email address." : "")
      .prop("hidden", !invalidEmail);

    $("#message-error")
      .text(emptyQuestion ? "Enter your question." : "")
      .prop("hidden", !emptyQuestion);

    $(email).attr("aria-invalid", String(invalidEmail));
    $(question).attr("aria-invalid", String(emptyQuestion));

    if (invalidEmail || emptyQuestion) {
      $("#enquiry-result").text("");
      (invalidEmail ? email : question).focus();
      return;
    }

    // Use .text() to display the question as plain text.
    $("#enquiry-result").text("Enquiry preview (not sent): " + message);
  });

}); 