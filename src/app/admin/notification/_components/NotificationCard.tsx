"use client";
import { getApiErrorMessage } from "@/utils/customMessage";
import { useDeleteSingleNotificationMutation } from "@/redux/api/notificationApi";
import { Bell, Trash2 } from "lucide-react";
import moment from "moment";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

export default function NotificationCard({ notification }) {
  const [deleteFn, { isLoading }] = useDeleteSingleNotificationMutation();
  const router = useRouter();
  // Reported-post notifications carry the feed id in `reference` (QA #68)
  const feedId =
    notification?.reference && typeof notification.reference === "string"
      ? notification.reference
      : null;

  const handleDelete = async (id) => {
    try {
      const res = await deleteFn(id).unwrap();
      if (res.success) {
        toast.success("Notification Deleted");
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Request failed"));
    }
  };
  return (
    <div
      onClick={() =>
        feedId && router.push(`/admin/content-moderation?feed=${feedId}`)
      }
      className={`flex items-center justify-between gap-x-5 rounded-xl px-4 py-5 ${
        feedId ? "cursor-pointer" : ""
      } ${
        notification?.read
          ? "border border-[#A57EA5] bg-white text-black"
          : "bg-gradient-to-tr from-[#ec8e76] to-[#E36B4E] text-white"
      } `}
    >
      <div className="flex items-center gap-x-5">
        <Bell size={32} />

        <div>
          <p className="text-[22px] text-xl font-semibold">
            {notification?.message}
          </p>
          <p className="text-md"> {notification?.description}</p>
        </div>
      </div>

      <div className="flex gap-5">
        <p className="text-dark ml-3 font-bold">
          {moment(notification?.createdAt).startOf("hour").fromNow()}
        </p>
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleDelete(notification?._id);
          }}
        >
          {isLoading ? (
            <div className="h-5 w-5 animate-spin rounded-full border-4 border-danger border-t-transparent"></div>
          ) : (
            <Trash2 className="text-red-500" />
          )}
        </button>
      </div>
    </div>
  );
}
