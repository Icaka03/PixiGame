import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface UserState {
  hero: number;
  name: string;

  status: "idle" | "loading" | "failed";
}

const initialState: UserState = {
  hero: 1,
  name: "John Doe",
  status: "idle",
};

export const UserSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setName: (state, action: PayloadAction<string>) => {
      state.name = action.payload; // ← was mutating state.value which doesn't exist
    },
    setHero: (state, action: PayloadAction<number>) => {
      state.hero = action.payload; // ← same, state.value doesn't exist
    },
  },
});

export const { setName, setHero } = UserSlice.actions;

// Selector
export const selectHero = (state: { user: UserState }) => state.user.hero;
export const selectName = (state: { user: UserState }) => state.user.name;

export default UserSlice.reducer;
