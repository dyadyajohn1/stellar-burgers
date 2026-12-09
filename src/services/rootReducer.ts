import { combineReducers } from '@reduxjs/toolkit';

import { constructorReducer } from './slices/constructorSlice';
import { feedsReducer } from './slices/feedsSlice';
import { ingredientsReducer } from './slices/ingredientsSlice';
import { orderInfoReducer } from './slices/orderInfoSlice';
import { orderReducer } from './slices/orderSlice';
import { ordersReducer } from './slices/ordersSlice';
import { userReducer } from './slices/userSlice';

export const rootReducer = combineReducers({
  ingredients: ingredientsReducer,
  burgerConstructor: constructorReducer,
  order: orderReducer,
  orderInfo: orderInfoReducer,
  feeds: feedsReducer,
  orders: ordersReducer,
  user: userReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
