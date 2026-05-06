import { Link } from "react-router-dom";
const NotFound = () => (
	<div className="flex flex-col items-center justify-center min-h-screen">
		<h1 className="text-6xl font-bold">404</h1>
		<p className="text-xl">Ối! Trang bạn tìm kiếm không tồn tại.</p>
		<Link to="/" className="mt-4 px-4 py-2 bg-primary text-white rounded">
			Quay về trang chủ
		</Link>
	</div>
);

export default NotFound;
