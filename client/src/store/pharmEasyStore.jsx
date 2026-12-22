
import { configureStore } from "@reduxjs/toolkit";
import userReducer from "../features/userSlice.jsx";
import productReducer from "../features/productSlice.jsx";
import cartReducer from "../features/cartSlice.jsx";
import orderReducer from "../features/orderSlice.jsx";
import categoryReducer from "../features/categorySlice.jsx";

// The sign-in and cart are kept in the browser, so they survive the trip to the payment page
const load = (key, fallback) => {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
};

const pharmEasyStore = configureStore({
    preloadedState: {
        user: { currentUser: load("currentUser", {}), message: null, isLoading: false, isError: false, isSuccess: false },
        cart: { cartItems: load("cartItems", []) }
    },
    reducer: {
        user: userReducer,
        product: productReducer,
        cart: cartReducer,
        order: orderReducer,
        category: categoryReducer
    }
});

pharmEasyStore.subscribe(() => {
    const { user, cart } = pharmEasyStore.getState();
    try {
        localStorage.setItem("currentUser", JSON.stringify(user.currentUser));
        localStorage.setItem("cartItems", JSON.stringify(cart.cartItems));
    } catch (error) {
        console.log(error);
    }
});

export default pharmEasyStore;
