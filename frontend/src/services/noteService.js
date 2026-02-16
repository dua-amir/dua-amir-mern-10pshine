import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api/notes",
});

// Add interceptor to include Bearer token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error),
);

const noteService = {
  getNotes: () => api.get("/"),
  createNote: (data) => api.post("/", data),
  updateNote: (id, data) => api.put(`/${id}`, data),
  deleteNote: (id) => api.delete(`/${id}`),
  pinNote: (id, pin) => api.patch(`/${id}/pin`, { pinned: pin }),
  favoriteNote: (id, favorite) => api.patch(`/${id}/favorite`, { favorite }),
};

export default noteService;
