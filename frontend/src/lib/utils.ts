import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export const formatDateTime = (dateInput: string | Date): string => {
	const date =
		typeof dateInput === "string" ? new Date(dateInput) : dateInput;

	// Kiểm tra nếu ngày tháng không hợp lệ
	if (isNaN(date.getTime())) return "Ngày không hợp lệ";

	const d = date.getDate().toString().padStart(2, "0");
	const m = (date.getMonth() + 1).toString().padStart(2, "0");
	const y = date.getFullYear();
	const hr = date.getHours().toString().padStart(2, "0");
	const min = date.getMinutes().toString().padStart(2, "0");

	return `${d}/${m}/${y} ${hr}:${min}`;
};

export const formatPrice = (amount: number, currencyCode: string = "VND"): string => {
	if (currencyCode === "VND") {
		return new Intl.NumberFormat("vi-VN").format(amount) + " đ";
	}

	// Nếu là số nguyên thì không hiện .00
	const options: Intl.NumberFormatOptions = {
		style: "currency",
		currency: currencyCode,
	};
	if (amount % 1 === 0) {
		options.minimumFractionDigits = 0;
		options.maximumFractionDigits = 0;
	}

	return new Intl.NumberFormat("en-US", options).format(amount);
};
