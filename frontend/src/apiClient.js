import { getOrders } from "logic/orderLogic";
import { getMenuItemsCount } from "logic/menuLogic";
import { getRestaurantsCount } from "logic/restaurantLogic";

// Simple facade used by pages to fetch dashboard data.
export const api = {
  getOrders,
  getMenuItemsCount,
  getRestaurantsCount,
};

