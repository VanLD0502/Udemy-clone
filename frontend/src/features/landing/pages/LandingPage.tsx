import Banner from "@/features/landing/components/Banner";
import CategoryList from "@/features/landing/components/CategoryList";
import InfiniteRollList from "@/features/landing/components/InfiniteRollList";
import LandingFooter from "@/features/landing/components/LandingFooter";
import Header from "@/shared/components/layouts/Header";
import api from "@/lib/axios";
import { useEffect, useState } from "react";
import type { Course } from "@/types";

interface LandingData {
	techVanguard: Course[];
	creativeMastery: Course[];
	pulseOfLearning: Course[];
	activeBanner?: {
		title: string;
		subtitle: string;
		imageKey: string;
		linkUrl?: string;
		couponCode?: string;
	};
}

const LandingPage = () => {
	const [categories, setCategories] = useState<
		{ id: number; name: string; subCategories: any[] }[]
	>([]);
	const [landingData, setLandingData] = useState<LandingData | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const fetchData = async () => {
			setIsLoading(true);
			try {
				// 1. Fetch categories
				const catRes = await api.get("/categories/full-categories");
				const cats = catRes.data || [];
				setCategories(cats);

				// 2. Fetch aggregated landing data
				const devCat = cats.find((c: any) => c.name === "Development");
				const designCat = cats.find((c: any) => c.name === "Design");

				const landingRes = await api.get("/courses/landing", {
					params: {
						DevelopmentCategoryId: devCat?.id,
						DesignCategoryId: designCat?.id,
					},
				});

				if (landingRes.data.isSuccess) {
					setLandingData(landingRes.data.data);
				}
			} catch (error) {
				console.error("Failed to fetch landing data", error);
			} finally {
				setIsLoading(false);
			}
		};
		fetchData();
	}, []);

	return (
		<div className="px-0 bg-slate-50 dark:bg-slate-950 min-h-screen">
			<Header />

			<div className="grow">
				<CategoryList categories={categories} />
				<Banner activeBanner={landingData?.activeBanner} />
			</div>

			<div className="max-w-[1600px] mx-auto py-20 space-y-24">
				{/* Section 1: Tech Vanguard (Development) */}
				<InfiniteRollList
					title="Tech Vanguard: Top Development Courses"
					initialCourses={landingData?.techVanguard}
				/>

				{/* Section 2: Creative Mastery (Design) */}
				<InfiniteRollList
					title="Creative Mastery: Master Modern Design"
					initialCourses={landingData?.creativeMastery}
				/>

				{/* Section 3: Pulse of Learning (Trending) */}
				<InfiniteRollList
					title="Pulse of Learning: What's Trending Now"
					initialCourses={landingData?.pulseOfLearning}
				/>
			</div>

			<LandingFooter />
		</div>
	);
};

export default LandingPage;
