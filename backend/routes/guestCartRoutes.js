import express from "express";
import {
  getGuestCart,
  createGuestId,
  addToGuestCart,
  updateGuestCartItem,
  removeFromGuestCart,
  clearGuestCart,
  transferGuestCart,
} from "../controllers/guestCartController.js";

const router = express.Router();

// Create a guest ID
router.post("/create", createGuestId);

// Get cart for a guest
router.get("/:guestId", getGuestCart);

// Add item to cart
router.post("/:guestId/add", addToGuestCart);

// Update item quantity
router.put("/:guestId/update/:productId", updateGuestCartItem);

// Remove item from cart
router.delete("/:guestId/remove/:productId", removeFromGuestCart);

// Clear cart
router.delete("/:guestId/clear", clearGuestCart);

// Transfer guest cart to user cart (when user logs in or registers)
router.post("/:guestId/transfer/:userId", transferGuestCart);

export const guestCartRoutes = router; 