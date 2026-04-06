import axios from "axios";

const storeApi = axios.create({
	baseURL: import.meta.env.VITE_STORAGE_BASE_URL || "http://localhost:9111",
	withCredentials: true,
});

export const BaseStoreUrl =
	import.meta.env.VITE_STORAGE_BASE_URL || "http://localhost:9111";
export default storeApi;
