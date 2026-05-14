import api from "@/shared/lib/axios";
import axios from "axios";
import { BaseStoreUrl } from "@/shared/lib/storeApi";

const CHUNK_SIZE = 5 * 1024 * 1024;

export type UploadProgressCallback = (percent: number) => void;

export const assetService = {
	/**
	 * Upload file nhỏ (dưới 15MB) sử dụng Single Put
	 */
	uploadSingle: async (
		file: File,
		bucketName: string = "videos",
		onProgress?: UploadProgressCallback,
	) => {
		const response = await api.post("/assets/init", {
			bucketName,
			contentType: file.type,
		});

		const { url, fields } = response.data;

		const formData = new FormData();
		Object.entries(fields).forEach(([key, value]) =>
			formData.append(key, value as string),
		);
		formData.append("file", file);

		await axios.post(url, formData, {
			onUploadProgress: (progressEvent) => {
				if (onProgress) {
					const total = progressEvent.total || file.size;
					const percent = Math.round(
						(progressEvent.loaded * 100) / total,
					);
					onProgress(percent);
				}
			},
		});

		return fields["key"] as string;
	},

	/**
	 * Upload file lớn sử dụng Multipart Upload
	 */
	uploadMultipart: async (
		file: File,
		bucketName: string = "videos",
		onProgress?: UploadProgressCallback,
	) => {
		let createdDate = new Date().toUTCString();

		const initRes = await api.post("/assets/multipart/init", {
			method: "POST",
			bucketName,
			contentType: file.type,
			xAmzAcl: "public-read",
			createdDate,
		});

		const { key, signature } = initRes.data as {
			key: string;
			signature: string;
		};

		const xmlString = await axios
			.post(`${BaseStoreUrl}/${bucketName}/${key}?uploads`, null, {
				headers: {
					Authorization: `AWS admin:${signature}`,
					"x-amz-date": createdDate,
					"x-amz-acl": "public-read",
					"Content-Type": file.type,
				},
			})
			.then((res) => res.data as string);

		const parser = new DOMParser();
		const xmlDoc = parser.parseFromString(xmlString, "text/xml");
		const uploadId =
			xmlDoc.getElementsByTagName("UploadId")[0]?.textContent;

		if (!uploadId) throw new Error("Missing UploadId");

		const totalParts = Math.ceil(file.size / CHUNK_SIZE);
		const completedParts: { PartNumber: number; ETag: string }[] = [];

		for (let i = 0; i < totalParts; i++) {
			const partNumber = i + 1;
			const start = i * CHUNK_SIZE;
			const end = Math.min(start + CHUNK_SIZE, file.size);
			const chunk = file.slice(start, end);

			createdDate = new Date().toUTCString();

			const signRes = await api.post("/assets/multipart/init", {
				method: "PUT",
				bucketName,
				objectKey: key,
				uploadId,
				partNumber,
				createdDate,
			});

			const { signature: partSignature } = signRes.data as {
				signature: string;
			};

			const uploadRes = await axios.put(
				`${BaseStoreUrl}/${bucketName}/${key}?partNumber=${partNumber}&uploadId=${uploadId}`,
				chunk,
				{
					headers: {
						Authorization: `AWS admin:${partSignature}`,
						"x-amz-date": createdDate,
						"Content-Type": "application/octet-stream",
					},
					onUploadProgress: (progressEvent) => {
						if (onProgress) {
							const uploadedBytes = start + progressEvent.loaded;
							const percent = Math.round(
								(uploadedBytes * 100) / file.size,
							);
							onProgress(percent);
						}
					},
				},
			);

			const etag = uploadRes.headers["etag"];
			if (!etag) throw new Error("Missing ETag");

			completedParts.push({
				PartNumber: partNumber,
				ETag: String(etag).replace(/"/g, ""),
			});
		}

		await api.post("/assets/multipart/complete", {
			objectKey: key,
			bucketName,
			uploadId,
			parts: completedParts,
		});

		return key;
	},

	/**
	 * Tự động chọn phương thức upload dựa trên kích thước file
	 */
	uploadVideo: async (
		file: File,
		bucketName: string = "videos",
		onProgress?: UploadProgressCallback,
	) => {
		if (file.size > 15 * 1024 * 1024) {
			return assetService.uploadMultipart(file, bucketName, onProgress);
		} else {
			return assetService.uploadSingle(file, bucketName, onProgress);
		}
	},

	/**
	 * Tạo bản ghi Asset trên database sau khi upload thành công lên Storage
	 */
	createAsset: async (
		key: string,
		name: string,
		className: string = "asset",
	) => {
		const response = await api.post("/assets/video", {
			key,
			name,
			class: className,
		});
		return response.data;
	},
};
