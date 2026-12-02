"use client";
import { useDebounce } from "@/hooks/useDebounce";
import { getApiErrorMessage } from "@/utils/customMessage";
import { Image, Input, Modal, Table } from "antd";
import { Tooltip } from "antd";
import { ConfigProvider } from "antd";
import { AlertTriangle, Filter, Search, Trophy, Trash2 } from "lucide-react";
import { Eye } from "lucide-react";
import { UserX } from "lucide-react";
import { CheckCircle } from "lucide-react";
import { useState } from "react";
import CustomConfirm from "@/components/CustomConfirm/CustomConfirm";
import ProfileModal from "@/components/SharedModals/ProfileModal";
import {
  useChangeUserStatusMutation,
  useDeleteUserMutation,
  useGetAllusersQuery,
} from "@/redux/api/userApi";
import toast from "react-hot-toast";
import PointMangementModal from "@/components/SharedModals/PointMangementModal";
import moment from "moment";

export default function BussinessAccDetailsTable({
  limit,
}: {
  limit?: number;
}) {
  const [searchText, setSearchText] = useState("");
  const debouncedSearch = useDebounce(searchText);
  const [currentPage, setCurrentPage] = useState(1);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [pointModalOpen, setPointModalOpen] = useState(false);
  const [role, setRole] = useState<string | null>(null);
  const [selectedUser, SetSelecteduser] = useState<any>(null);
  // Warn user (reason required) - QA #70
  const [warnTarget, setWarnTarget] = useState<any>(null);
  const [warnReason, setWarnReason] = useState("");

  // User data with query parameters
  const { data: users, isLoading } = useGetAllusersQuery({
    limit: limit || 10,
    page: currentPage,
    searchText: debouncedSearch,
  });

  const data = users?.data?.userList?.map((user, inx) => {
    return {
      key: user?._id || inx + 1,
      id: user?._id,
      // Full Name
      name: `${user?.firstName || ""} ${user?.lastName || ""}`,

      // Image
      userImg: user?.photoUrl,
      // Basic Info
      email: user?.email || "N/A",
      contact: user?.phoneNumber || "N/A",

      // Date of birth / age (QA #5/#6)
      dob: user?.dob || null,
      warningCount: user?.warningCount ?? 0,

      // Date (Formatted)
      date: moment(user?.createdAt).format("DD-MM-YYYY-HH:mm"),

      // Status
      status: user?.status || "N/A",

      // User Type
      userType: user?.role,

      // Extra Fields
      headline: user?.headline || "",
      expertise: user?.expertise?.join(", ") || "N/A",
      skills: user?.skills,
      followers: user?.followers ?? 0,
      following: user?.following ?? 0,
      points: user?.points ?? 0,
      avgRating: user?.avgRating ?? 0,
      isProfileSetup: user?.isProfileSetup ? "Completed" : "Incomplete",
      customId: user?.id || "N/A",
    };
  });

  // Delete User Handler
  const [deleteUser, { isLoading: deleteLoading }] = useDeleteUserMutation();

  // change user status api
  const [changeUserStatus, { isLoading: changeUserStatusLoading }] =
    useChangeUserStatusMutation();

  // Approve / Block / Unblock handler
  const handleApproveUser = async (id, status, reason?: string) => {
    try {
      const payload = {
        userId: id,
        status: status,
        ...(reason ? { reason } : {}),
      };
      const res = await changeUserStatus(payload).unwrap();

      if (res?.data?.message) {
        toast.success(res?.data?.message || "User status updated successfully");
      } else {
        toast.success(res?.message || "User status updated successfully");
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to update user status"));
    }
  };

  // Delete User
  const handleDeleteUser = async (id) => {
    try {
      const res = await deleteUser(id).unwrap();
      toast.success(res?.data?.message || "User deleted successfully");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete user"));
    }
  };

  // Conditional action buttons based on status
  const renderActions = (record) => {
    const { status } = record;
    const { userType } = record;
    return (
      <div className="flex-center-start gap-x-3">
        {/* View button - always available */}
        <Tooltip title="Show Details">
          <button
            onClick={() => {
              setProfileModalOpen(true);
              setRole(userType);
              SetSelecteduser(record);
            }}
          >
            <Eye color="#1B70A6" size={22} />
          </button>
        </Tooltip>

        <Tooltip title="Point Management">
          <button
            onClick={() => {
              setPointModalOpen(true);
              SetSelecteduser(record);
            }}
          >
            <Trophy color="#1B70A6" size={22} />
          </button>
        </Tooltip>

        {/* Warn user - reason is required */}
        {status !== "blocked" && userType !== "admin" && (
          <Tooltip title="Warn User">
            <button
              onClick={() => {
                setWarnTarget(record);
                setWarnReason("");
              }}
            >
              <AlertTriangle color="#FA8C16" size={22} />
            </button>
          </Tooltip>
        )}

        {/* Conditional buttons based on status */}
        {status === "pending" && (
          <Tooltip title="Approve User">
            <CustomConfirm
              title="Approve User"
              description="Are you sure you want to approve this user?"
              onConfirm={() => handleApproveUser(record?.id, "active")}
            >
              <button>
                <CheckCircle color="#52C41A" size={22} />
              </button>
            </CustomConfirm>
          </Tooltip>
        )}

        {status === "active" && (
          <Tooltip title="Block User">
            <CustomConfirm
              title="Block User"
              description="Are you sure to block this user?"
              onConfirm={() => handleApproveUser(record?.id, "blocked")}
            >
              <button>
                <UserX color="#F16365" size={22} />
              </button>
            </CustomConfirm>
          </Tooltip>
        )}

        {status === "blocked" && (
          <Tooltip title="User is blocked">
            <CustomConfirm
              title="Unblock User"
              description="Are you sure to unblock this user?"
              onConfirm={() => handleApproveUser(record?.id, "active")}
            >
              <button>
                <UserX color="gray" size={22} />
              </button>
            </CustomConfirm>
          </Tooltip>
        )}

        {status === "warning" && (
          <Tooltip title="User is warned">
            <CustomConfirm
              title="Activate User"
              description="Are you sure to activate this user?"
              onConfirm={() => handleApproveUser(record?.id, "active")}
            >
              <button>
                <UserX color="gray" size={22} />
              </button>
            </CustomConfirm>
          </Tooltip>
        )}

        {/* Delete button - always available */}
        <Tooltip title="Delete User">
          <CustomConfirm
            title="Delete User"
            description="Are you sure you want to delete this user? This action cannot be undone."
            onConfirm={() => handleDeleteUser(record?.id)}
          >
            <button disabled={deleteLoading}>
              <Trash2 color="#F16365" size={22} />
            </button>
          </CustomConfirm>
        </Tooltip>
      </div>
    );
  };

  // ================== Table Columns ================
  const columns = [
    {
      title: "User Name",
      dataIndex: "name",
      render: (value, record) => (
        <div className="flex-center-start gap-x-2">
          {record?.userImg ? (
            <Image
              src={record?.userImg}
              alt="User avatar"
              width={52}
              height={52}
              className="aspect-square rounded-full"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-200">
              <UserX size={24} color="#9CA3AF" />
            </div>
          )}
          <p className="font-medium">{value}</p>
        </div>
      ),
    },
    {
      title: "Email",
      dataIndex: "email",
    },
    {
      title: "User Type",
      dataIndex: "userType",
      filters: [
        { text: "Expert", value: "expert" },
        { text: "Consult", value: "consult" },
      ],
      filterIcon: (filtered) => (
        <Filter
          size={16}
          color={filtered ? "#1B70A6" : "#000000"}
          style={{ cursor: "pointer" }}
        />
      ),
      onFilter: (value, record) => record.userType === value,
      render: (value) => (
        <span
          className={`rounded-full px-3 py-1 text-sm font-semibold ${
            value === "consult"
              ? "border bg-green-100 text-green-600"
              : value === "expert"
                ? "border bg-blue-100 text-blue-600"
                : "border bg-gray-100 text-gray-600"
          }`}
        >
          {value === "expert" ? "Expert" : "Consultee"}
        </span>
      ),
    },
    {
      title: "Age / DOB",
      dataIndex: "dob",
      render: (dob) =>
        dob ? (
          <div>
            <p>{moment(dob).format("DD-MM-YYYY")}</p>
            <p className="text-xs text-gray-500">
              {moment().diff(moment(dob), "years")} yrs
            </p>
          </div>
        ) : (
          "N/A"
        ),
    },
    {
      title: "Joining Date",
      dataIndex: "date",
    },
    {
      title: "Status",
      dataIndex: "status",
      filters: [
        { text: "Active", value: "active" },
        { text: "Blocked", value: "blocked" },
        { text: "Warning", value: "warning" },
      ],
      filterIcon: (filtered) => (
        <Filter
          size={16}
          color={filtered ? "#1B70A6" : "#000000"}
          style={{ cursor: "pointer" }}
        />
      ),
      onFilter: (value, record) => record.status === value,
      render: (value, record) => (
        <span
          className={`rounded-full px-3 py-1 text-sm font-semibold ${
            value === "active"
              ? "border bg-green-100 text-green-600"
              : value === "blocked"
                ? "border bg-red-100 text-red-600"
                : "border bg-yellow-100 text-yellow-600"
          }`}
        >
          {value}
          {value === "warning" && record?.warningCount > 0
            ? ` (${record.warningCount})`
            : ""}
        </span>
      ),
    },
    {
      title: "Action",
      dataIndex: "action",
      render: (_, record) => renderActions(record),
    },
  ];

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#1B70A6",
          colorInfo: "#1B70A6",
        },
      }}
    >
      <div className="mb-3 ml-auto w-1/3 gap-x-5">
        <Input
          placeholder="Search by name or email"
          prefix={<Search className="mr-2 text-black" size={20} />}
          className="h-11 !rounded-lg !border !text-base"
          onChange={(e) => setSearchText(e.target.value)}
        />
      </div>

      <Table
        style={{ overflowX: "auto", overflowY: "auto" }}
        columns={columns}
        dataSource={data}
        scroll={{ x: "max-content" }}
        loading={isLoading}
        pagination={{
          current: currentPage,
          pageSize: limit || 10,
          total: users?.meta?.total || 0,
          onChange: (page) => setCurrentPage(page),
          showTotal: (total) => `Total ${total} items`,
        }}
      />

      <ProfileModal
        open={profileModalOpen}
        setOpen={setProfileModalOpen}
        role={role}
        selectedUser={selectedUser}
      />

      <Modal
        centered
        destroyOnClose
        open={!!warnTarget}
        title={`Warn ${warnTarget?.name || "user"}`}
        okText="Send Warning"
        confirmLoading={changeUserStatusLoading}
        onCancel={() => setWarnTarget(null)}
        onOk={async () => {
          if (!warnReason.trim()) {
            toast.error("Please provide a reason");
            return;
          }
          await handleApproveUser(warnTarget?.id, "warning", warnReason.trim());
          setWarnTarget(null);
        }}
      >
        <p className="mb-2 text-sm text-gray-600">
          The user will get an in-app notification and an email with this reason.
        </p>
        <Input.TextArea
          rows={4}
          value={warnReason}
          onChange={(e) => setWarnReason(e.target.value)}
          maxLength={300}
          showCount
          placeholder="Reason for the warning"
        />
      </Modal>

      <PointMangementModal
        open={pointModalOpen}
        setOpen={setPointModalOpen}
        selectedUser={selectedUser}
      />
    </ConfigProvider>
  );
}
