import { configureStore } from "@reduxjs/toolkit";
import venueReducer from "./Venue.js";
import avReducer from "./Equipment.js";
import mealsReducer from "./Meal.js";

export default configureStore({
  reducer: {
    venue: venueReducer,
    av: avReducer,
    meals: mealsReducer,
  },
});