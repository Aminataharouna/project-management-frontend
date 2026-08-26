import axios from "axios";


const api = axios.create({
    baseURL: "http://127.0.0.1:8000/api",
    headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
    },
});

// Ajouter automatiquement le token
api.interceptors.request.use((config) => {

    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// LOGIN
export const login = async (data) => {

    const response = await api.post("/login", data);

    return response.data;

};

// CHANGER MOT DE PASSE
export const changePassword = async (data) => {

    const response = await api.post("/change-password", data);

    return response.data;

};

// GESTION DES UTILISATEURS
export const getUsers = async () => {
    const response = await api.get("/users");
    return response.data;
};

export const createUser = async (data) => {
    const response = await api.post("/users", data);
    return response.data;
};

export const updateUser = async (id, data) => {
    const response = await api.put(`/users/${id}`, data);
    return response.data;
};

export const deleteUser = async (id) => {
    const response = await api.delete(`/users/${id}`);
    return response.data;
};

export default api;