import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8088/api";

console.log("API URL configured as:", API_URL);

// Test the connection to the backend server
const testConnection = async () => {
  try {
    console.log("Sending request to:", `${API_URL}/auth/test`);

    // Set a timeout to avoid long waiting times
    const response = await axios.get(`${API_URL}/auth/test`, {
      timeout: 5000, // 5 seconds timeout
    });

    console.log("Connection successful!", response.data);
    return {
      success: true,
      message: "Connection to backend successful",
      data: response.data,
    };
  } catch (error) {
    console.error("Connection failed!", {
      message: error.message,
      code: error.code,
      response: error.response,
      request: error.request
        ? "Request was made but no response received"
        : "No request was made",
    });

    // Provide more specific error messages based on the error type
    let errorMessage = "Connection to backend failed";

    if (error.code === "ECONNREFUSED") {
      errorMessage = "Backend server is not running. Please start the server.";
    } else if (error.code === "ERR_NETWORK") {
      errorMessage =
        "Network error. Please check if the backend server is running.";
    } else if (error.code === "ETIMEDOUT" || error.code === "TIMEOUT") {
      errorMessage =
        "Connection timed out. Backend server might be overloaded or unreachable.";
    } else if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      errorMessage = `Backend server returned error: ${error.response.status} ${error.response.statusText}`;
    }

    throw new Error(errorMessage);
  }
};

export default testConnection;
