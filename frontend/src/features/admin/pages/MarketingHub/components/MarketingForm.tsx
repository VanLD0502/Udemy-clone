import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useMarketingHubStore } from "../../../store/useMarketingHubStore";
import { useCreateBanner, useUpdateBanner, useCreateGlobalCampaign, useUpdateGlobalCampaign } from "../../../hooks/useMarketing";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { assetService } from "@/services/assetService";

const bannerSchema = z.object({
  title: z.string().min(1, "Tiêu đề không được để trống"),
  subtitle: z.string().min(1, "Nội dung phụ không được để trống"),
  imageKey: z.string().min(1, "Vui lòng upload ảnh"),
  couponCode: z.string().optional(),
  startDate: z.string().optional(),
  expiryDate: z.string().optional(),
  isActive: z.boolean().default(true),
});

type FormValues = z.infer<typeof bannerSchema>;

const MarketingForm = () => {
  const selectedItem = useMarketingHubStore((state) => state.selectedItem);
  const activeTab = useMarketingHubStore((state) => state.activeTab);
  const setSelectedItem = useMarketingHubStore((state) => state.setSelectedItem);
  const setActiveTab = useMarketingHubStore((state) => state.setActiveTab);
  const updatePreviewData = useMarketingHubStore((state) => state.updatePreviewData);
  const createType = useMarketingHubStore((state) => state.createType);
  
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const createBanner = useCreateBanner();
  const updateBanner = useUpdateBanner();
  const createCampaign = useCreateGlobalCampaign();
  const updateCampaign = useUpdateGlobalCampaign();

  const isEdit = !!selectedItem;
  const isCampaignTab = isEdit ? !!selectedItem?.couponCode : createType === "campaign";

  const { register, handleSubmit, watch, reset, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(bannerSchema),
    defaultValues: {
      title: "",
      subtitle: "",
      imageKey: "",
      isActive: true,
    }
  });

  // Sync form with selected item
  useEffect(() => {
    if (selectedItem) {
      reset({
        title: selectedItem.title,
        subtitle: selectedItem.subtitle,
        imageKey: selectedItem.imageKey,
        couponCode: selectedItem.couponCode || "",
        isActive: selectedItem.isActive,
        startDate: selectedItem.startDate ? new Date(selectedItem.startDate).toISOString().split('T')[0] : "",
        expiryDate: selectedItem.endDate ? new Date(selectedItem.endDate).toISOString().split('T')[0] : "",
      });
    } else {
      reset({
        title: "",
        subtitle: "",
        imageKey: "",
        isActive: true,
      });
    }
  }, [selectedItem, reset]);

  // Real-time preview sync (Debounced to fix lag)
  const watchedValues = watch();
  useEffect(() => {
    const handler = setTimeout(() => {
      updatePreviewData(watchedValues);
    }, 400); // 400ms delay

    return () => clearTimeout(handler);
  }, [watchedValues, updatePreviewData]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const key = await assetService.uploadSingle(file, "images");
      setValue("imageKey", key);
      toast.success("Tải ảnh lên thành công");
    } catch (error) {
      toast.error("Không thể tải ảnh lên. Vui lòng thử lại.");
    } finally {
      setIsUploading(false);
    }
  };

  const onSubmit = async (data: FormValues) => {
    try {
      if (isCampaignTab) {
        if (isEdit) {
          await updateCampaign.mutateAsync({ 
            id: selectedItem.id, 
            data: { ...data, bannerId: selectedItem.id, couponCode: data.couponCode || "", startDate: data.startDate || "", expiryDate: data.expiryDate || "", discountValue: 0, couponType: 1 } as any 
          });
          toast.success("Chiến dịch đã được cập nhật!");
        } else {
          await createCampaign.mutateAsync({ ...data, couponCode: data.couponCode || "", startDate: data.startDate || "", expiryDate: data.expiryDate || "", discountValue: 0, couponType: 1 } as any);
          toast.success("Chiến dịch mới đã được tạo!");
        }
      } else {
        if (isEdit) {
          await updateBanner.mutateAsync({ id: selectedItem.id, data });
          toast.success("Banner đã được cập nhật!");
        } else {
          await createBanner.mutateAsync(data as any);
          toast.success("Banner mới đã được tạo!");
        }
      }
      setSelectedItem(null);
    } catch (error) {
      toast.error("Thao tác thất bại. Vui lòng kiểm tra lại.");
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-md border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in duration-300">
      <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-800 dark:text-white">
          {isEdit ? "Chỉnh sửa" : "Thêm mới"} {isCampaignTab ? "Chiến dịch" : "Banner"}
        </h2>
        {isEdit && (
          <button 
            onClick={() => setSelectedItem(null)}
            className="text-xs font-medium text-rose-500 hover:underline"
          >
            Hủy chỉnh sửa
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-tight">Tiêu đề chính</label>
            <input 
              {...register("title")}
              placeholder="Nhập tiêu đề banner..."
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-1 focus:ring-sky-500 outline-none transition-all text-sm"
            />
            {errors.title && <p className="text-rose-500 text-[11px] font-medium">{errors.title.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-tight">Nội dung phụ</label>
            <textarea 
              {...register("subtitle")}
              placeholder="Nhập mô tả ngắn gọn cho chiến dịch..."
              rows={2}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-1 focus:ring-sky-500 outline-none transition-all text-sm resize-none"
            />
            {errors.subtitle && <p className="text-rose-500 text-[11px] font-medium">{errors.subtitle.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-tight">Hình ảnh minh họa</label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200 transition-all disabled:opacity-50"
              >
                {isUploading ? "Đang tải lên..." : "Chọn ảnh từ máy tính"}
              </button>
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*"
                className="hidden"
              />
              <div className="flex-1 overflow-hidden">
                <input 
                  {...register("imageKey")}
                  readOnly
                  placeholder="Chưa có ảnh nào được chọn"
                  className="w-full bg-transparent border-none outline-none text-[10px] text-slate-400 font-mono italic truncate"
                />
              </div>
            </div>
            {errors.imageKey && <p className="text-rose-500 text-[11px] font-medium">{errors.imageKey.message}</p>}
          </div>
        </div>

        {isCampaignTab && (
          <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-tight">Mã khuyến mãi</label>
              <input 
                {...register("couponCode")}
                placeholder="Ví dụ: SUMMER50"
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-1 focus:ring-sky-500 outline-none transition-all text-sm font-mono font-bold"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-tight">Ngày áp dụng</label>
              <input 
                type="date"
                {...register("startDate")}
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-1 focus:ring-sky-500 outline-none transition-all text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-tight">Ngày kết thúc</label>
              <input 
                type="date"
                {...register("expiryDate")}
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-1 focus:ring-sky-500 outline-none transition-all text-xs"
              />
            </div>
          </div>
        )}

        <div className="pt-4 flex justify-end">
          <button 
            type="submit"
            disabled={isUploading || createBanner.isPending || updateBanner.isPending || createCampaign.isPending || updateCampaign.isPending}
            className={`px-8 py-3 rounded-lg font-bold text-sm transition-all shadow-sm active:scale-95 ${
              isEdit ? "bg-amber-500 hover:bg-amber-600" : "bg-sky-500 hover:bg-sky-600"
            } text-white disabled:bg-slate-300`}
          >
            {isEdit ? "Cập nhật thay đổi" : "Lưu dữ liệu"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default MarketingForm;
