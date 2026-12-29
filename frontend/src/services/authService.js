
import api from "./api";

export const MIN_PASSWORD_LENGTH = 8;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const normalizeEmail = (email = "") =>
    email.trim().toLowerCase();

export const validateLogin = ({ email = "", password = "" }) => {
    const errors = {};

    if (!email.trim()) {
        errors.email = "Email is required.";
    } else if (!EMAIL_PATTERN.test(email.trim())) {
        errors.email = "Enter a valid email address.";
    }

    if (!password) {
        errors.password = "Password is required.";
    }

    return errors;
};

export const validateRegister = ({ name = "", email = "", password = "" }) => {
    const errors = {};

    if (!name.trim()) {
        errors.name = "Full name is required.";
    }

    if (!email.trim()) {
        errors.email = "Email is required.";
    } else if (!EMAIL_PATTERN.test(email.trim())) {
        errors.email = "Enter a valid email address.";
    }

    if (!password) {
        errors.password = "Password is required.";
    } else if (password.length < MIN_PASSWORD_LENGTH) {
        errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
    }

    return errors;
};

export const registerUser = async (userData) => {
    await api.get("/auth/csrf");
    const response = await api.post("/auth/register", userData);
    return response.data;
};

export const loginUser = async (credentials) => {
    await api.get("/auth/csrf");
    const response = await api.post("/auth/login", credentials);
    return response.data;
};

export const getCurrentUser = async () => {
    const response = await api.get("/auth/me");
    return response.data;
};

export const logoutUser = async () => {
    await api.get("/auth/csrf");
    await api.post("/auth/logout");
};
