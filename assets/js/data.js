/**
 * Seed content for a static site.
 * User-submitted reviews/resources are stored separately in localStorage.
 */

export const restaurants = [
  {
    id: "noodle-nook",
    name: "Noodle Nook",
    cuisine: "Asian • Noodles",
    area: "Near Campus",
    price: "$",
    tags: ["late-night", "quick", "comfort"],
    featured: true,
  },
  {
    id: "green-bowl-co",
    name: "Green Bowl Co.",
    cuisine: "Salads • Bowls",
    area: "Student District",
    price: "$$",
    tags: ["healthy", "vegetarian-friendly"],
    featured: true,
  },
  {
    id: "brick-oven-slice",
    name: "Brick Oven Slice",
    cuisine: "Pizza • Italian",
    area: "Downtown",
    price: "$",
    tags: ["group-friendly", "budget"],
    featured: false,
  },
  {
    id: "cafe-luna",
    name: "Café Luna",
    cuisine: "Coffee • Bakery",
    area: "Near Library",
    price: "$$",
    tags: ["study", "quiet"],
    featured: false,
  },
];

export const featuredReviews = [
  {
    id: "r1",
    restaurantId: "noodle-nook",
    title: "Best post-lab meal",
    rating: 5,
    price: "$",
    vibe: "Casual",
    pros: ["Fast service", "Big portions", "Spicy options"],
    cons: ["Tiny seating area"],
    body:
      "If you’re walking back from lab and need something warm, this hits. I got the garlic chili noodles and it was ready in ~6 minutes.",
    author: "Maya • Sophomore",
  },
  {
    id: "r2",
    restaurantId: "green-bowl-co",
    title: "Healthy that actually tastes good",
    rating: 4,
    price: "$$",
    vibe: "Bright",
    pros: ["Great protein options", "Good value for $$"],
    cons: ["Busy at lunch"],
    body:
      "I usually avoid “healthy bowls” but the sauces are legit. Pro tip: go before noon to skip the line.",
    author: "Jordan • Senior",
  },
  {
    id: "r3",
    restaurantId: "brick-oven-slice",
    title: "Go-to for group nights",
    rating: 4,
    price: "$",
    vibe: "Loud",
    pros: ["Cheap slices", "Open late"],
    cons: ["Parking can be rough"],
    body:
      "Perfect for splitting costs with roommates. Two slices + drink is a solid student combo.",
    author: "Ari • First-year",
  },
];

export const resourceHighlights = [
  {
    id: "res1",
    title: "Campus Food Pantry Hours",
    category: "Food support",
    description:
      "Find weekly pantry hours, eligibility info, and how to book a pickup time.",
    url: "https://example.com",
    badge: "Helpful this week",
  },
  {
    id: "res2",
    title: "Student Discounts Master List",
    category: "Savings",
    description:
      "A student-curated list of local discounts (restaurants, transit, gyms).",
    url: "https://example.com",
    badge: "Save money",
  },
  {
    id: "res3",
    title: "Best Study Spots Map",
    category: "Study",
    description:
      "Quiet corners, outlets, and late-night spaces—rated by students.",
    url: "https://example.com",
    badge: "Study smarter",
  },
];

