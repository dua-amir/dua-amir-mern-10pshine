import axios from "axios";

const API_URL = "/api/folders";

const getFolders = () => axios.get(API_URL);

const createFolder = (data) => axios.post(API_URL, data);

const updateFolder = (id, data) => axios.put(`${API_URL}/${id}`, data);

const deleteFolder = (id) => axios.delete(`${API_URL}/${id}`);

const folderService = {
  getFolders,
  createFolder,
  updateFolder,
  deleteFolder,
};

export default folderService;
