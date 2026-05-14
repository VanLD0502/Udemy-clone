import { useState, useEffect, useMemo } from "react";
import { useParams, useOutletContext } from "react-router-dom";
import { Plus, Loader2, Trash2 } from "lucide-react";
import api from "@/shared/lib/axios";
import { toast } from "sonner";
import CourseEditHeader from "../components/Utils/CourseEditHeader";
import CourseEditSaveButton from "../components/Utils/CourseEditSaveButton";
import { useFormStore } from "@/features/common";

interface IntendedLearnersData {
	whatYouWillLearn: string[];
	requirements: string[];
	whoIsCourseFor: string[];
}

const CourseIntendedLearnersPage = () => {
	const { courseId } = useParams();
	const { fetchCompletionStatus } = useOutletContext<{
		fetchCompletionStatus: () => Promise<void>;
	}>();
	const {
		setDirty: setGlobalDirty,
		setSaving: setGlobalSaving,
		setSaveAction,
	} = useFormStore();
	const [isLoading, setIsLoading] = useState(true);
	const [isSaving, setIsSaving] = useState(false);

	const [whatYouWillLearn, setWhatYouWillLearn] = useState<string[]>([
		"",
		"",
		"",
		"",
	]);
	const [requirements, setRequirements] = useState<string[]>([""]);
	const [whoIsCourseFor, setWhoIsCourseFor] = useState<string[]>([""]);

	const [initialData, setInitialData] = useState<IntendedLearnersData | null>(
		null,
	);

	const isDirty = useMemo(() => {
		if (!initialData) return false;
		return (
			JSON.stringify(whatYouWillLearn) !==
				JSON.stringify(initialData.whatYouWillLearn) ||
			JSON.stringify(requirements) !==
				JSON.stringify(initialData.requirements) ||
			JSON.stringify(whoIsCourseFor) !==
				JSON.stringify(initialData.whoIsCourseFor)
		);
	}, [whatYouWillLearn, requirements, whoIsCourseFor, initialData]);

	useEffect(() => {
		setGlobalDirty(isDirty);

		setSaveAction(handleSave);
		return () => {
			setSaveAction(null);
		};
	}, [
		isDirty,
		setGlobalDirty,
		setSaveAction,
		whatYouWillLearn,
		requirements,
		whoIsCourseFor,
	]);

	useEffect(() => {
		const fetchIntendedLearners = async () => {
			try {
				const response = await api.get(
					`/courses/${courseId}?fields[course]=whatYouWillLearn,requirements,whoIsCourseFor`,
				);
				const course = response.data;

				const data: IntendedLearnersData = {
					whatYouWillLearn: ["", "", "", ""],
					requirements: [""],
					whoIsCourseFor: [""],
				};

				// Parse strings to arrays
				if (course.whatYouWillLearn) {
					try {
						const parsed = JSON.parse(course.whatYouWillLearn);
						data.whatYouWillLearn =
							parsed.length >= 4
								? parsed
								: [
										...parsed,
										...Array(4 - parsed.length).fill(""),
									];
					} catch {}
				}

				if (course.requirements) {
					try {
						const parsed = JSON.parse(course.requirements);
						if (parsed.length > 0) data.requirements = parsed;
					} catch {}
				}

				if (course.whoIsCourseFor) {
					try {
						const parsed = JSON.parse(course.whoIsCourseFor);
						if (parsed.length > 0) data.whoIsCourseFor = parsed;
					} catch {}
				}

				setWhatYouWillLearn(data.whatYouWillLearn);
				setRequirements(data.requirements);
				setWhoIsCourseFor(data.whoIsCourseFor);
				setInitialData(data);
			} catch (error) {
				console.error("Error fetching intended learners:", error);
				toast.error("Failed to load intended learners data");
			} finally {
				setIsLoading(false);
			}
		};

		if (courseId) {
			fetchIntendedLearners();
		}
	}, [courseId]);

	const handleSave = async () => {
		setIsSaving(true);
		setGlobalSaving(true);
		try {
			const payload: IntendedLearnersData = {
				whatYouWillLearn: whatYouWillLearn,
				requirements: requirements,
				whoIsCourseFor: whoIsCourseFor,
			};

			await api.patch(`/courses/${courseId}/intended-learners`, payload);
			toast.success("Đã lưu thành công");
			setInitialData(payload);
			// Cập nhật lại status của menu
			await fetchCompletionStatus();
		} catch (error: any) {
			console.error("Save error:", error);
			toast.error(error.response?.data || "Không thể lưu thông tin");
		} finally {
			setIsSaving(false);
			setGlobalSaving(false);
		}
	};

	const updateItem = (
		setter: React.Dispatch<React.SetStateAction<string[]>>,
		index: number,
		value: string,
	) => {
		if (value.length > 160) return; // Giới hạn 160 ký tự
		setter((prev) => {
			const newArr = [...prev];
			newArr[index] = value;
			return newArr;
		});
	};

	const addItem = (
		setter: React.Dispatch<React.SetStateAction<string[]>>,
	) => {
		setter((prev) => [...prev, ""]);
	};

	const removeItem = (
		setter: React.Dispatch<React.SetStateAction<string[]>>,
		index: number,
		minItems: number,
	) => {
		setter((prev) => {
			if (prev.length <= minItems) return prev; // Không xóa nếu đạt limit tối thiểu
			const newArr = [...prev];
			newArr.splice(index, 1);
			return newArr;
		});
	};

	const renderDynamicInputList = (
		title: string,
		description: string,
		items: string[],
		setter: React.Dispatch<React.SetStateAction<string[]>>,
		minItems: number,
		placeholder: string,
	) => {
		return (
			<div className="mb-12">
				<h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
					{title}
				</h3>
				<p className="text-slate-600 dark:text-slate-400 mb-6">
					{description}
				</p>

				<div className="space-y-4">
					{items.map((item, index) => (
						<div
							key={index}
							className="flex items-center gap-3 w-full"
						>
							<div className="relative flex-1 group">
								<input
									type="text"
									value={item}
									placeholder={placeholder}
									onChange={(e) =>
										updateItem(
											setter,
											index,
											e.target.value,
										)
									}
									className="w-full text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg px-4 py-3 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all pr-12"
								/>
								<div className="absolute right-4 inset-y-0 flex items-center pointer-events-none">
									<span className="text-sm text-slate-400 group-focus-within:text-slate-500 font-medium">
										{160 - item.length}
									</span>
								</div>
							</div>
							{items.length > minItems && (
								<button
									onClick={() =>
										removeItem(setter, index, minItems)
									}
									className="p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
									title="Delete"
								>
									<Trash2 size={20} />
								</button>
							)}
						</div>
					))}
				</div>

				<div className="mt-4">
					<button
						onClick={() => addItem(setter)}
						className="flex items-center gap-2 font-bold text-primary hover:text-primary/80 transition-colors py-2"
					>
						<Plus size={20} />
						Add more to your response
					</button>
				</div>
			</div>
		);
	};

	if (isLoading) {
		return (
			<div className="flex h-full items-center justify-center">
				<Loader2 className="w-8 h-8 text-primary animate-spin" />
			</div>
		);
	}

	return (
		<div className="flex-1 min-h-screen bg-[#fcfcfd] dark:bg-[#020617] pb-20 custom-scrollbar">
			<div className="max-w-5xl mx-auto pt-12">
				<CourseEditHeader
					title="Đối tượng học viên"
					description="Các mô tả sau đây sẽ hiển thị công khai trên Trang đích của khóa học và ảnh hưởng trực tiếp đến hiệu suất khóa học của bạn."
				/>

				{renderDynamicInputList(
					"Mục tiêu khóa học: Học viên sẽ học được gì?",
					"Bạn phải nhập ít nhất 4 mục tiêu hoặc kết quả học tập mà học viên có thể mong đợi đạt được sau khi hoàn thành khóa học của bạn.",
					whatYouWillLearn,
					setWhatYouWillLearn,
					4,
					"Ví dụ: Xác định vai trò và trách nhiệm của người quản lý dự án",
				)}

				{renderDynamicInputList(
					"Các yêu cầu hoặc điều kiện tiên quyết để tham gia khóa học là gì?",
					"Liệt kê các kỹ năng, kinh nghiệm, công cụ hoặc thiết bị cần thiết mà học viên nên có trước khi tham gia khóa học của bạn. Nếu không có yêu cầu, hãy tận dụng không gian này như một cơ hội để giảm bớt rào cản cho người mới bắt đầu.",
					requirements,
					setRequirements,
					1,
					"Ví dụ: Không yêu cầu kinh nghiệm lập trình. Bạn sẽ học mọi thứ cần thiết",
				)}

				{renderDynamicInputList(
					"Khóa học này dành cho ai?",
					"Viết mô tả rõ ràng về đối tượng học viên mục tiêu cho khóa học của bạn, những người sẽ thấy nội dung khóa học có giá trị. Điều này sẽ giúp bạn thu hút đúng đối tượng học viên.",
					whoIsCourseFor,
					setWhoIsCourseFor,
					1,
					"Ví dụ: Nhà phát triển Python mới bắt đầu quan tâm đến khoa học dữ liệu",
				)}
			</div>
		</div>
	);
};

export default CourseIntendedLearnersPage;
