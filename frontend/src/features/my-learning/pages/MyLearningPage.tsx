import React, { useState } from "react";
import Header from "@/shared/components/layouts/Header";
import MyLearningTabs, { type MyLearningTab } from "../components/MyLearningTabs";
import EnrollmentCard from "../components/EnrollmentCard";
import OrderHistoryList from "../components/OrderHistoryList";
import CertificateCard from "../components/CertificateCard";
import { motion, AnimatePresence } from "framer-motion";

const MyLearningPage = () => {
	const [activeTab, setActiveTab] = useState<MyLearningTab>("courses");

	// --- Mock Data ---
	const mockEnrollments = [
		{
			id: 1,
			courseTitle: "Advanced React 19 Patterns & Performance",
			instructorName: "Alex Rivera",
			thumbnailUrl: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800",
			progress: 65,
			rating: 5,
		},
		{
			id: 2,
			courseTitle: "Modern UI Design with Tailwind CSS v4",
			instructorName: "Sarah Chen",
			thumbnailUrl: "https://images.unsplash.com/photo-1586717791821-3f44a563eb4c?w=800",
			progress: 30,
		},
		{
			id: 3,
			courseTitle: "Full-Stack System Architecture Masterclass",
			instructorName: "Marcus Thorne",
			thumbnailUrl: "https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=800",
			progress: 100,
			rating: 4,
		},
	];

	const mockCertificates = [
		{
			id: 1,
			courseTitle: "UI Fundamentals & Visual Hierarchy",
			instructorName: "Sarah Chen",
			thumbnailUrl: "https://images.unsplash.com/photo-1586717791821-3f44a563eb4c?w=800",
			issuedAt: "Sep 15, 2024",
			pdfUrl: "#",
		},
	];

	const renderContent = () => {
		switch (activeTab) {
			case "courses":
				return (
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
						{mockEnrollments.map((item) => (
							<EnrollmentCard key={item.id} enrollment={item} />
						))}
					</div>
				);
			case "orders":
				return <OrderHistoryList />;
			case "certificates":
				return (
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
						{mockCertificates.map((item) => (
							<CertificateCard key={item.id} certificate={item} />
						))}
					</div>
				);
			default:
				return null;
		}
	};

	return (
		<div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
			<Header />
			<MyLearningTabs activeTab={activeTab} onTabChange={setActiveTab} />

			<main className="flex-grow container mx-auto px-4 lg:px-8 py-8">
				<AnimatePresence mode="wait">
					<motion.div
						key={activeTab}
						initial={{ opacity: 0, y: 10 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: -10 }}
						transition={{ duration: 0.2 }}
					>
						{renderContent()}
					</motion.div>
				</AnimatePresence>
			</main>
		</div>
	);
};

export default MyLearningPage;
