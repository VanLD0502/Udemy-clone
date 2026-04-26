import Banner from "@/components/Landing/Banner";
import CategoryList from "@/components/Landing/CategoryList";
import InfiniteRollList from "@/components/Landing/InfiniteRollList";
import LandingFooter from "@/components/Landing/LandingFooter";
import Header from "@/components/Layouts/Header";
import api from "@/lib/axios";
import { useEffect, useState } from "react";

const LandingPage = () => {
    const [categories, setCategories] = useState<{id: number, name: string, subCategories: any[]}[]>([]);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await api.get("/categories/full-categories");
                setCategories(res.data || []);
            } catch (error) {
                console.error("Failed to fetch categories", error);
            }
        };
        fetchCategories();
    }, []);

    // Tìm ID cho Development và Design
    const devCategory = categories.find(c => c.name === "Development");
    const designCategory = categories.find(c => c.name === "Design");

	return (
		<div className="px-0 bg-slate-50 dark:bg-slate-950 min-h-screen">
			<Header />

			<div className="grow">
				<CategoryList categories={categories} />
				<Banner />
			</div>

			<div className="container mx-auto py-20 space-y-24">
                {/* Section 1: Tech Vanguard (Development) */}
                <InfiniteRollList 
                    title="Tech Vanguard: Top Development Courses" 
                    categoryId={devCategory?.id}
                    sortBy="Newest"
                />

                {/* Section 2: Creative Mastery (Design) */}
                <InfiniteRollList 
                    title="Creative Mastery: Master Modern Design" 
                    categoryId={designCategory?.id}
                    sortBy="Newest"
                />

                {/* Section 3: Pulse of Learning (Trending) */}
                <InfiniteRollList 
                    title="Pulse of Learning: What's Trending Now" 
                    sortBy="MostReviewed"
                />
			</div>

			<LandingFooter />
		</div>
	);
};

export default LandingPage;
