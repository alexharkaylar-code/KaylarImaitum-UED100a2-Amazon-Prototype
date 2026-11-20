// Source: jQuery ready event - OpenJS Foundation (n.d.-a)
$(document).ready(function () {

  // FEATURE 1: STAR RATINGS
  // from HTML, <span class="stars" data-rating="4.5"></span> allows code to 
  // read that number and fills in the star symbols accordingly
  // Source: data-* attributes - MDN Web Docs (n.d.-c)

 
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

    // Feature 2: ADD TO BASKET BUTTON
  // Each click on a button adds 1 to the basket number in the header.

  // The basket starts at 0. Change this number to start higher.
  var basketCount = 0;

  // Run this code whenever any "Add to basket" button is clicked.
  $(".add-to-basket").click(function () {

    // Add 1 to the counter and show it in the header.
    basketCount = basketCount + 1;
    $("#basket-count").text(basketCount);

    // Change the button text to confirm the click.
    $(this).text("Added ✔");

    // Remember which button was clicked, so the timer below can use it.
    var clickedButton = $(this);

    // Source: setTimeout - MDN Web Docs (n.d.-f)
    // After 1 second=1000 milliseconds, put the original text back.
    setTimeout(function () {
      clickedButton.text("Add to basket");
    }, 1000);
  });


   // Feature 3: SEARCH BAR
  // Type a word and press Enter to show only the products whose name contains it.

  // Source: .submit() - OpenJS Foundation (n.d.-d); event.preventDefault() - OpenJS Foundation (n.d.-e)
  $("#search-form").submit(function (event) {

    // Stop the form from reloading the page.
    event.preventDefault();

    // Read what was typed, in lowercase with extra spaces removed.
    var searchWord = $("#search-input").val().toLowerCase().trim();

    // Count how many products match.
    var matches = 0;

    // Check every product card one by one.
    $(".product-card").each(function () {

      // Get this card's search words from data-name in the HTML.
      var productName = $(this).data("name");

      // Source: String.prototype.indexOf() - MDN Web Docs (n.d.-g)
      // -1 means the word wasn't found in the name.
      if (productName.indexOf(searchWord) !== -1) {
        $(this).show();          // match: show the card
        matches = matches + 1;   // add to the count
      } else {
        $(this).hide();          // no match: hide the card
      }
    });

    // Show the "no results" message only if nothing matched.
    if (matches === 0) {
      $("#no-results").removeClass("hidden");
    } else {
      $("#no-results").addClass("hidden");
    }
  });

  // When the search box is emptied, bring every product back.
  $("#search-input").keyup(function () {

    if ($(this).val() === "") {
      $(".product-card").show();               // show all products again
      $("#no-results").addClass("hidden");     // hides the "no results" message
    }
  });

  // FEATURE 4: CLICKING A FEATURED CATEGORY CIRCLE
  // The clicked circle gets an orange ring (the CSS class "selected").
  $(".category-item").click(function (event) {

    // Stops the "#" link from jumping to the top of the page.
    event.preventDefault();

    // Remove the ring from all circles first...
    $(".category-circle").removeClass("selected");

    // ...then add it to the circle that was clicked.
    $(this).find(".category-circle").addClass("selected");
  });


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

});
