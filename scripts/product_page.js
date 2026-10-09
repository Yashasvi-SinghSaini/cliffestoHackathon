function changeImg(element) {
  const mainImg = document.getElementById("mainImg");
  mainImg.src = element.src;
}

// Sample data pools for randomness
const sampleUsernames = [
  "Priya Singh",
  "Rahul Verma",
  "Ananya Gupta",
  "Vikram Malhotra",
  "Neha Patel",
  "Amit Kumar",
  "Sneha Rao",
  "Rohan Mehta",
  "Pooja Joshi",
  "Karan Kapoor",
  "Divya Sen",
  "Piyush",
];

const sampleReviews = [
  "Great product! The quality exceeded my expectations.",
  "Decent quality for the price, but delivery took a bit long.",
  "Absolute waste of money. Stopped working after two days.",
  "Amazing fabric and perfect fit. Highly recommend it to everyone!",
  "It's okay, nothing extraordinary, but gets the job done.",
  "Very comfortable and looks exactly like the product pictures.",
  "Poor stitching quality. A bit disappointed with this purchase.",
];

// Helper function to get a random integer between min and max (inclusive)
function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Helper function to get a random item from an array
function getRandomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function addReviews() {
  // Function to generate and insert random reviews
  const reviewContainer = document.getElementById("rl");

  // Clear existing content if needed
  reviewContainer.innerHTML = "";

  // Generate a random number between 10 and 50
  const totalReviews = getRandomInt(10, 30);

  for (let i = 0; i < totalReviews; i++) {
    const username = getRandomItem(sampleUsernames);
    const reviewText = getRandomItem(sampleReviews);
    const rating = getRandomInt(1, 5); // Random star rating from 1 to 5

    // Create a review wrapper div
    const reviewCard = document.createElement("div");
    reviewCard.className = "review-item";
    reviewCard.style.cssText =
      "border-bottom: 1px solid #eee; padding: 12px 0; margin-bottom: 8px;";

    // Populate the inner HTML of the review card
    reviewCard.innerHTML = `
            <h4 style="margin: 0 0 4px 0; font-size: 16px; color: #333;">${username}</h4>
            <div style="color: #f39c12; margin-bottom: 6px; font-size: 14px;">${"★".repeat(rating)}${"☆".repeat(5 - rating)}</div>
            <p style="margin: 0; color: #666; font-size: 14px;">${reviewText}</p>
        `;

    // Append the review card to the #rl container
    reviewContainer.appendChild(reviewCard);
  }
}

window.addEventListener("DOMContentLoaded", addReviews);
