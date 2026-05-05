import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface ScoreState {
  value: number;
  status: "idle" | "loading" | "failed";
}

const initialState: ScoreState = {
  value: 0,
  status: "idle",
};

export const ScoreSlice = createSlice({
  name: "score",
  initialState,
  reducers: {
    increment: (state) => {
      state.value += 10;
    },

    incrementByAmount: (state, action: PayloadAction<number>) => {
      state.value += action.payload;
    },
    reset: (state) => {
      state.value = 0;
    },
  },
});

export const { increment, incrementByAmount, reset } = ScoreSlice.actions;

// Selector
export const selectCount = (state: { counter: ScoreState }) =>
  state.counter.value;

export default ScoreSlice.reducer;
