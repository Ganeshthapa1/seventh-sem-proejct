import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { formatPrice } from "../../utils/format";
import toast from "react-hot-toast";
import { PencilIcon, TrashIcon, PlusIcon } from "@heroicons/react/24/outline";
import "../../styles/AdminProducts.css";

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // 'add' or 'edit'
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    stock: "",
    image: null,
    imagePreview: "",
    featured: false,
    isBestSeller: false,
  });
  const [categories, setCategories] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [imageErrors, setImageErrors] = useState({});

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const API_URL =
        import.meta.env.VITE_API_URL || "http://localhost:8088/api";
      const token = localStorage.getItem("token");

      const response = await axios.get(`${API_URL}/admin/products`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("Products fetched:", response.data);
      setProducts(response.data.products || response.data);
    } catch (error) {
      console.error("Error fetching products:", error);
      toast.error("Failed to load products");
      // Set sample data for demonstration
      setSampleProducts();
    } finally {
      setLoading(false);
    }
  };

  const setSampleProducts = () => {
    // Sample data for demonstration
    const sampleProducts = [
      {
        _id: "1",
        name: "Nepali Traditional Hat",
        description: "Authentic handmade Nepali traditional hat",
        price: 1200,
        category: "Clothing",
        stock: 25,
        image: "https://via.placeholder.com/150",
      },
      {
        _id: "2",
        name: "Handmade Pashmina Shawl",
        description: "Premium quality pashmina shawl made in Nepal",
        price: 3500,
        category: "Accessories",
        stock: 15,
        image: "https://via.placeholder.com/150",
      },
      {
        _id: "3",
        name: "Nepali Tea Collection",
        description: "Assortment of premium Nepali teas",
        price: 850,
        category: "Food",
        stock: 50,
        image: "https://via.placeholder.com/150",
      },
      {
        _id: "4",
        name: "Handcrafted Singing Bowl",
        description: "Traditional Nepali singing bowl for meditation",
        price: 2200,
        category: "Handicrafts",
        stock: 10,
        image: "https://via.placeholder.com/150",
      },
      {
        _id: "5",
        name: "Nepali Spice Set",
        description: "Collection of authentic Nepali spices",
        price: 750,
        category: "Food",
        stock: 30,
        image: "https://via.placeholder.com/150",
      },
      {
        _id: "6",
        name: "Thangka Painting",
        description: "Traditional Buddhist Thangka painting",
        price: 15000,
        category: "Art",
        stock: 5,
        image: "https://via.placeholder.com/150",
      },
    ];

    setProducts(sampleProducts);
  };

  const fetchCategories = async () => {
    try {
      const API_URL =
        import.meta.env.VITE_API_URL || "http://localhost:8088/api";
      const response = await axios.get(`${API_URL}/categories`);
      setCategories(response.data);
    } catch (error) {
      console.error("Error fetching categories:", error);
      // Sample categories
      setCategories([
        { _id: "1", name: "Clothing" },
        { _id: "2", name: "Accessories" },
        { _id: "3", name: "Food" },
        { _id: "4", name: "Handicrafts" },
        { _id: "5", name: "Art" },
      ]);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleFile = (file) => {
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => {
        setFormData({
          ...formData,
          image: file,
          imagePreview: reader.result,
        });
      };
      reader.readAsDataURL(file);
    } else {
      toast.error("Please upload an image file");
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: "",
      category: "",
      stock: "",
      image: null,
      imagePreview: "",
      featured: false,
      isBestSeller: false,
    });
  };

  const openAddModal = () => {
    resetForm();
    setModalMode("add");
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setSelectedProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      stock: product.stock,
      image: null,
      imagePreview: product.image,
      featured: product.featured || false,
      isBestSeller: product.isBestSeller || false,
    });
    setModalMode("edit");
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const API_URL =
        import.meta.env.VITE_API_URL || "http://localhost:8088/api";
      const token = localStorage.getItem("token");

      // Validate form data
      if (
        !formData.name ||
        !formData.description ||
        !formData.price ||
        !formData.category ||
        !formData.stock
      ) {
        toast.error("Please fill all required fields");
        return;
      }

      // First upload the image if there is one
      let imageUrl = formData.imagePreview;

      if (formData.image && formData.image instanceof File) {
        const imageFormData = new FormData();
        imageFormData.append("image", formData.image);

        console.log("Uploading image...");

        try {
          const uploadResponse = await axios.post(
            `${API_URL}/upload/image`,
            imageFormData,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "multipart/form-data",
              },
            }
          );

          console.log("Upload response:", uploadResponse.data);

          // Handle different possible response formats
          if (uploadResponse.data) {
            if (uploadResponse.data.url) {
              // Format: { url: 'path/to/image' }
              imageUrl = uploadResponse.data.url;
            } else if (uploadResponse.data.imageUrl) {
              // Format: { imageUrl: 'path/to/image' }
              imageUrl = uploadResponse.data.imageUrl;
            } else if (uploadResponse.data.path) {
              // Format: { path: 'path/to/image' }
              imageUrl = uploadResponse.data.path;
            } else if (uploadResponse.data.filename) {
              // Format: { filename: 'filename.jpg' }
              imageUrl = `/images/products/${uploadResponse.data.filename}`;
            } else if (typeof uploadResponse.data === "string") {
              // Format: 'path/to/image'
              imageUrl = uploadResponse.data;
            } else {
              // If we can't identify a format, log the response
              console.error(
                "Unknown image upload response format:",
                uploadResponse.data
              );
              toast.error("Image upload response format not recognized");
              return;
            }
            console.log("Image uploaded successfully:", imageUrl);
          } else {
            toast.error("Failed to upload image: Invalid response format");
            return;
          }
        } catch (uploadError) {
          console.error("Error uploading image:", uploadError);
          const errorMsg =
            uploadError.response?.data?.message || uploadError.message;
          toast.error(`Failed to upload image: ${errorMsg}`);
          return;
        }
      }

      // Now create or update the product with the image URL
      const productData = {
        name: formData.name,
        description: formData.description,
        price: Number(formData.price),
        category: formData.category,
        stock: Number(formData.stock),
        image: imageUrl,
        featured: Boolean(formData.featured),
        isBestSeller: Boolean(formData.isBestSeller),
      };

      console.log("Product data to be sent:", productData);

      let response;
      let endpoint =
        modalMode === "add"
          ? `${API_URL}/admin/products`
          : `${API_URL}/admin/products/${selectedProduct._id}`;

      if (modalMode === "add") {
        console.log("Adding new product with data:", productData);
        response = await axios.post(endpoint, productData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        console.log("Product added successfully:", response.data);
        toast.success("Product added successfully");
      } else {
        console.log("Updating product with data:", productData);
        response = await axios.put(endpoint, productData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        console.log("Product updated successfully:", response.data);
        toast.success("Product updated successfully");
      }

      setShowModal(false);
      fetchProducts();

      // Reset form data
      setFormData({
        name: "",
        description: "",
        price: "",
        category: "",
        stock: "",
        image: null,
        imagePreview: "",
        featured: false,
        isBestSeller: false,
      });
    } catch (error) {
      console.error("Error saving product:", error);
      const errorMessage = error.response?.data?.message || error.message;
      toast.error(
        `Failed to ${
          modalMode === "add" ? "add" : "update"
        } product: ${errorMessage}`
      );
    }
  };

  const handleDelete = async (productId) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        const API_URL =
          import.meta.env.VITE_API_URL || "http://localhost:8088/api";
        const token = localStorage.getItem("token");

        console.log("Deleting product with ID:", productId);

        const response = await axios.delete(
          `${API_URL}/admin/products/${productId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        console.log("Delete response:", response.data);
        toast.success("Product deleted successfully");
        fetchProducts();
      } catch (error) {
        console.error("Error deleting product:", error);
        const errorMessage = error.response?.data?.message || error.message;
        toast.error(`Failed to delete product: ${errorMessage}`);
      }
    }
  };

  // Function to resolve product image path
  const getProductImage = (product) => {
    // If there's a recorded error for this image, use placeholder
    if (imageErrors[product._id]) {
      return "https://via.placeholder.com/150";
    }

    // If no image property, use placeholder
    if (!product.image) {
      return "https://via.placeholder.com/150";
    }

    const imagePath = product.image;
    const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8088/api";
    const BASE_URL = API_URL.replace("/api", "");

    // If it's already a full URL, return it
    if (imagePath.startsWith("http")) {
      return imagePath;
    }

    // If it's a relative path in the images folder
    if (imagePath.startsWith("/images/")) {
      return imagePath;
    }

    // If it has the uploads/products path
    if (imagePath.includes("uploads/products")) {
      return `${BASE_URL}${imagePath}`;
    }

    // Try frontend public path as a last resort
    return `/images/products/${imagePath.split("/").pop()}`;
  };

  // Handle image load error
  const handleImageError = (productId) => {
    setImageErrors((prev) => ({
      ...prev,
      [productId]: true,
    }));
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="admin-products">
      <div className="products-header">
        <h1 className="page-title">Products</h1>
        <button className="add-product-btn" onClick={openAddModal}>
          <PlusIcon className="w-5 h-5" />
          Add Product
        </button>
      </div>

      <div className="products-grid">
        {products.map((product) => (
          <div key={product._id} className="product-card">
            <div className="product-image-container">
              <img
                src={getProductImage(product)}
                alt={product.name}
                className="product-image"
                onError={() => handleImageError(product._id)}
              />
              <div className="product-actions">
                <button
                  className="edit-btn"
                  onClick={() => openEditModal(product)}
                >
                  <PencilIcon className="w-4 h-4" />
                </button>
                <button
                  className="delete-btn"
                  onClick={() => handleDelete(product._id)}
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="product-info">
              <h3 className="product-name">{product.name}</h3>
              <p className="product-price">{formatPrice(product.price)}</p>
              <div className="product-meta">
                <span className="product-category">{product.category}</span>
                <span
                  className={`product-stock ${
                    product.stock < 10 ? "low-stock" : ""
                  }`}
                >
                  {product.stock} in stock
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content product-modal">
            <h2 className="modal-title">
              {modalMode === "add" ? "Add New Product" : "Edit Product"}
            </h2>
            <form onSubmit={handleSubmit} className="product-form">
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="name">Product Name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="price">Price (NPR)</label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="category">Category</label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((category) => (
                      <option key={category._id} value={category.name}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="stock">Stock Quantity</label>
                  <input
                    type="number"
                    id="stock"
                    name="stock"
                    value={formData.stock}
                    onChange={handleInputChange}
                    min="0"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="4"
                  required
                ></textarea>
              </div>

              <div className="form-group">
                <div className="checkbox-group">
                  <input
                    type="checkbox"
                    id="featured"
                    name="featured"
                    checked={formData.featured}
                    onChange={(e) =>
                      setFormData({ ...formData, featured: e.target.checked })
                    }
                  />
                  <label htmlFor="featured">Featured Product</label>
                </div>
              </div>

              <div className="form-group">
                <div className="checkbox-group">
                  <input
                    type="checkbox"
                    id="isBestSeller"
                    name="isBestSeller"
                    checked={formData.isBestSeller}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        isBestSeller: e.target.checked,
                      })
                    }
                  />
                  <label htmlFor="isBestSeller">Best Seller</label>
                </div>
              </div>

              <div className="form-group">
                <label>Product Image</label>
                <div
                  className={`image-upload-area ${
                    dragActive ? "drag-active" : ""
                  }`}
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                >
                  {formData.imagePreview ? (
                    <div className="image-preview-container">
                      <img
                        src={formData.imagePreview}
                        alt="Product preview"
                        className="image-preview"
                      />
                      <button
                        type="button"
                        className="remove-image-btn"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            image: null,
                            imagePreview: "",
                          })
                        }
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="upload-icon">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                          />
                        </svg>
                      </div>
                      <p>Drag & drop an image here, or click to select</p>
                      <input
                        type="file"
                        id="image"
                        name="image"
                        onChange={handleImageChange}
                        accept="image/*"
                        className="file-input"
                      />
                    </>
                  )}
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="save-btn">
                  {modalMode === "add" ? "Add Product" : "Update Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
