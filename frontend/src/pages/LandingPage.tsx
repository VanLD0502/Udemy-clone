import CourseVideoModal from "@/components/Course/CourseVideoModal";
import Banner from "@/components/Landing/Banner";
import CategoryList from "@/components/Landing/CategoryList";
import CourseCardList from "@/components/Landing/CourseCardList";
import ExamRecommendCard from "@/components/Landing/ExamRecommendCard";
import InfoCarousel from "@/components/Landing/InfoCarousel";
import LandingFooter from "@/components/Landing/LandingFooter";
import RecommendCard from "@/components/Landing/RecommendCard";
import RecommendList from "@/components/Landing/RecommendList";
import RecommendSection from "@/components/Landing/RecommendSection";
import Header from "@/components/Layouts/Header";
import api from "@/lib/axios";
import { useExams } from "@/Query/LandingPageQuery";
import { useAuthStore } from "@/stores/useAuthStore";
import type { CourseData, QuizData } from "@/types/data";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

export const MOCK_COURSES = [
	{
		id: 1,
		title: "The Complete 2024 Web Development Bootcamp",
		slug: "the-complete-2024-web-development-bootcamp",
		instructor: "Dr. Angela Yu",
		thumbnailUrl:
			"https://images.unsplash.com/photo-1587620962725-abab7fe55159?q=80&w=800",
		rating: 4.8,
		reviewCount: 320540,
		price: 12.99,
		originalPrice: 84.99,
		isBestSeller: true,
	},
	{
		id: 2,
		title: "Ultimate AWS Certified Solutions Architect Associate 2024",
		slug: "ultimate-aws-certified-solutions-architect-associate-2024",
		instructor: "Stephane Maarek",
		thumbnailUrl:
			"https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800",
		rating: 4.7,
		reviewCount: 154200,
		price: 14.99,
		originalPrice: 89.99,
		isBestSeller: true,
	},
	{
		id: 3,
		title: "100 Days of Code: The Complete Python Pro Bootcamp",
		slug: "100-days-of-code-the-complete-python-pro-bootcamp",
		instructor: "Dr. Angela Yu",
		thumbnailUrl:
			"https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=800",
		rating: 4.9,
		reviewCount: 210432,
		price: 11.99,
		originalPrice: 74.99,
	},
	{
		id: 4,
		title: "Mastering Figma: From Beginner to Pro Design",
		slug: "mastering-figma-from-beginner-to-pro-design",
		instructor: "Brad Traversy",
		thumbnailUrl:
			"https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=800",
		rating: 4.6,
		reviewCount: 12450,
		price: 13.99,
		originalPrice: 49.99,
		isBestSeller: false,
	},
	{
		id: 5,
		title: "Adobe Premiere Pro CC – Essentials Training Course",
		slug: "adobe-premiere-pro-cc-essentials-training-course",
		instructor: "Phil Ebiner",
		thumbnailUrl:
			"https://images.unsplash.com/photo-1536240478700-b869070f9279?q=80&w=800",
		rating: 4.8,
		reviewCount: 45200,
		price: 12.99,
		originalPrice: 69.99,
		isBestSeller: true,
	},
	{
		id: 6,
		title: "Financial Analysis and Investing Masterclass 2024",
		slug: "financial-analysis-and-investing-masterclass-2024",
		instructor: "Steve Ballinger",
		thumbnailUrl:
			"https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?q=80&w=800",
		rating: 4.5,
		reviewCount: 8932,
		price: 15.99,
		originalPrice: 94.99,
	},
	{
		id: 7,
		title: "Machine Learning A-Z: AI, Python & R + ChatGPT Bonus",
		slug: "machine-learning-a-z-ai-python-r-chatgpt-bonus",
		instructor: "Kirill Eremenko",
		thumbnailUrl:
			"https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=800",
		rating: 4.7,
		reviewCount: 165000,
		price: 13.99,
		originalPrice: 84.99,
		isBestSeller: true,
	},
	{
		id: 8,
		title: "The Ultimate Drawing Course - Beginner to Advanced",
		slug: "the-ultimate-drawing-course-beginner-to-advanced",
		instructor: "Jaysen Batchelor",
		thumbnailUrl:
			"https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=800",
		rating: 4.6,
		reviewCount: 115200,
		price: 11.99,
		originalPrice: 79.99,
	},
];
const LandingPage = () => {
	return (
		<div className="px-0">
			<Header />

			<div className="grow">
				<Banner />
				<CategoryList />
			</div>

			<div className="container mx-auto py-10 space-y-16">
				<CourseCardList
					title="Popular for Information Technology"
					courses={MOCK_COURSES}
				/>

				{/* <RecommendSection
					title="Trắc nghiệm rèn luyện"
					query={useExams()}
					CardComponent={ExamRecommendCard}
				></RecommendSection> */}
			</div>

			<LandingFooter />
		</div>
	);
};

export default LandingPage;
