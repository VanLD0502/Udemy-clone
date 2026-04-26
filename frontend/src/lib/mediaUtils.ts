import { BaseStoreUrl } from "./storeApi";

/**
 * Trả về URL chuẩn của file từ MinIO storage dựa trên bucket và key.
 * @param bucket Tên bucket (e.g., 'videos', 'images', 'files')
 * @param key Key của file trong bucket
 * @returns Đường dẫn đầy đủ để truy cập file
 */
export const getMediaUrl = (bucket: string, key?: string | null): string => {
	if (!key) return "";
	
	// Nếu key đã là một URL đầy đủ (ví dụ từ Google OAuth hoặc placeholder)
	if (key.startsWith("http")) return key;

    // Encode key to handle spaces and special characters like ( )
    const encodedKey = key.split('/').map(part => encodeURIComponent(part)).join('/');

	return `${BaseStoreUrl}/${bucket}/${encodedKey}`;
};
