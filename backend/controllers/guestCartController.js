import GuestCart from "../models/GuestCart.js";
import Product from "../models/Product.js";
import { v4 as uuidv4 } from "uuid";
import Cart from "../models/Cart.js";

// Get cart for a guest user
export const getGuestCart = async (req, res) => {
  try {
    const { guestId } = req.params;

    // Find cart by guestId, populating product details
    let cart = await GuestCart.findOne({ guestId }).populate({
      path: "items.product",
      select: "name price images stock discount discountType image",
    });

    // If no cart exists, create a new one
    if (!cart) {
      cart = new GuestCart({ guestId, items: [] });
      await cart.save();
    }

    res.json(cart);
  } catch (error) {
    console.error("Error getting guest cart:", error);
    res.status(500).json({ message: "Failed to get cart", error: error.message });
  }
};

// Create or get guest ID
export const createGuestId = async (req, res) => {
  try {
    // Generate a unique ID for the guest
    const guestId = uuidv4();
    
    // Create an empty cart for this guest
    const cart = new GuestCart({ guestId, items: [] });
    await cart.save();
    
    res.json({ guestId, message: "Guest ID created successfully" });
  } catch (error) {
    console.error("Error creating guest ID:", error);
    res.status(500).json({ message: "Failed to create guest ID", error: error.message });
  }
};

// Add item to guest cart
export const addToGuestCart = async (req, res) => {
  try {
    const { guestId } = req.params;
    const { productId, quantity = 1, variant = null } = req.body;

    // Validate quantity
    if (quantity < 1) {
      return res.status(400).json({ message: "Quantity must be at least 1" });
    }

    // Find the product
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Check stock
    if (product.stock < quantity) {
      return res.status(400).json({ message: "Not enough stock available" });
    }

    // Find cart or create new one
    let cart = await GuestCart.findOne({ guestId });
    if (!cart) {
      cart = new GuestCart({ guestId, items: [] });
    }

    // Check if product already exists in cart
    const existingItemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );

    // Get price (consider discounts)
    let price = product.price;
    let discountedPrice = null;

    if (product.discount > 0) {
      if (product.discountType === "percentage") {
        discountedPrice = price * (1 - product.discount / 100);
      } else if (product.discountType === "fixed") {
        discountedPrice = price - product.discount;
      }
    }

    if (existingItemIndex > -1) {
      // Update existing item
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      // Add new item
      cart.items.push({
        product: productId,
        quantity,
        price,
        discountedPrice,
        selectedVariant: variant,
      });
    }

    // Save cart
    await cart.save();

    // Return updated cart with populated product details
    const updatedCart = await GuestCart.findById(cart._id).populate({
      path: "items.product",
      select: "name price images stock discount discountType image",
    });

    res.json(updatedCart);
  } catch (error) {
    console.error("Error adding to guest cart:", error);
    res.status(500).json({ message: "Failed to add item to cart", error: error.message });
  }
};

// Update item in guest cart
export const updateGuestCartItem = async (req, res) => {
  try {
    const { guestId, productId } = req.params;
    const { quantity } = req.body;

    // Validate quantity
    if (quantity < 1) {
      return res.status(400).json({ message: "Quantity must be at least 1" });
    }

    // Find the product to check stock
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Check stock
    if (product.stock < quantity) {
      return res.status(400).json({ message: "Not enough stock available" });
    }

    // Find cart
    const cart = await GuestCart.findOne({ guestId });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    // Find the item in the cart
    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );

    if (itemIndex === -1) {
      return res.status(404).json({ message: "Item not found in cart" });
    }

    // Update quantity
    cart.items[itemIndex].quantity = quantity;

    // Save cart
    await cart.save();

    // Return updated cart with populated product details
    const updatedCart = await GuestCart.findById(cart._id).populate({
      path: "items.product",
      select: "name price images stock discount discountType image",
    });

    res.json(updatedCart);
  } catch (error) {
    console.error("Error updating guest cart item:", error);
    res.status(500).json({ message: "Failed to update cart item", error: error.message });
  }
};

// Remove item from guest cart
export const removeFromGuestCart = async (req, res) => {
  try {
    const { guestId, productId } = req.params;

    // Find cart
    const cart = await GuestCart.findOne({ guestId });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    // Remove item from cart
    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );

    // Save cart
    await cart.save();

    // Return updated cart with populated product details
    const updatedCart = await GuestCart.findById(cart._id).populate({
      path: "items.product",
      select: "name price images stock discount discountType image",
    });

    res.json(updatedCart);
  } catch (error) {
    console.error("Error removing from guest cart:", error);
    res.status(500).json({ message: "Failed to remove item from cart", error: error.message });
  }
};

// Clear guest cart
export const clearGuestCart = async (req, res) => {
  try {
    const { guestId } = req.params;

    // Find cart
    const cart = await GuestCart.findOne({ guestId });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    // Clear items
    cart.items = [];

    // Save cart
    await cart.save();

    res.json({ message: "Cart cleared successfully", cart });
  } catch (error) {
    console.error("Error clearing guest cart:", error);
    res.status(500).json({ message: "Failed to clear cart", error: error.message });
  }
};

// Transfer guest cart to user cart
export const transferGuestCart = async (req, res) => {
  try {
    const { guestId, userId } = req.params;

    // Find the guest cart
    const guestCart = await GuestCart.findOne({ guestId }).populate({
      path: "items.product",
      select: "name price stock"
    });

    if (!guestCart || !guestCart.items || guestCart.items.length === 0) {
      return res.json({ message: "No items to transfer" });
    }

    // Find the user cart or create one
    let userCart = await Cart.findOne({ user: userId });
    
    if (!userCart) {
      userCart = new Cart({ user: userId, items: [] });
    }

    // Transfer items from guest cart to user cart
    for (const guestItem of guestCart.items) {
      // Check if product exists and has enough stock
      if (!guestItem.product) continue;
      
      // Check if product already exists in user cart
      const existingItemIndex = userCart.items.findIndex(
        item => item.product && item.product.toString() === guestItem.product._id.toString()
      );

      if (existingItemIndex > -1) {
        // If product exists, update quantity
        userCart.items[existingItemIndex].quantity += guestItem.quantity;
      } else {
        // Otherwise, add the new item
        userCart.items.push({
          product: guestItem.product._id,
          quantity: guestItem.quantity,
          price: guestItem.price,
          discountedPrice: guestItem.discountedPrice,
          selectedVariant: guestItem.selectedVariant
        });
      }
    }

    // Save user cart
    await userCart.save();

    // Clear guest cart
    guestCart.items = [];
    await guestCart.save();

    // Return the populated user cart
    const populatedUserCart = await Cart.findById(userCart._id).populate({
      path: "items.product",
      select: "name price images stock discount discountType image"
    });

    res.json({ 
      message: "Cart transferred successfully", 
      cart: populatedUserCart 
    });
  } catch (error) {
    console.error("Error transferring guest cart:", error);
    res.status(500).json({ message: "Failed to transfer cart", error: error.message });
  }
}; 