import { createSlice } from "@reduxjs/toolkit";

export const mealsSlice = createSlice({
  name: "meals",
  initialState: [
    { name: "Breakfast", cost: 50, selected: false, image: "https://cdn.pixabay.com/photo/2016/11/06/23/16/breakfast-1804436_960_720.jpg" },
    { name: "High Tea", cost: 25, selected: false, image: "https://cdn.pixabay.com/photo/2015/02/04/06/42/cup-623386_640.jpg" },
    { name: "Lunch", cost: 65, selected: false, image: "https://cdn.pixabay.com/photo/2023/05/30/06/16/vegetable-pan-8027678_640.jpg" },
    { name: "Dinner", cost: 70, selected: false, image: "https://cdn.pixabay.com/photo/2021/11/08/14/13/beef-6779218_640.jpg" },
  ],
  reducers: {
    toggleMealSelection: (state, action) => {
      state[action.payload].selected = !state[action.payload].selected;
    },
  },
});

export const { toggleMealSelection } = mealsSlice.actions;

export default mealsSlice.reducer;