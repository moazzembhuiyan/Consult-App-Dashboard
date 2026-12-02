"use client";

import {
  useChangeUserEmailMutation,
  useChangeUserPhoneMutation,
} from "@/redux/api/userApi";
import { getApiErrorMessage } from "@/utils/customMessage";
import { Input, Modal } from "antd";
import { useState } from "react";
import toast from "react-hot-toast";

type Field = "email" | "phone";

// Admin correction of a user's email / phone (QA #67)
export default function EditUserContactModal({
  open,
  field,
  userId,
  currentValue,
  onClose,
}: {
  open: boolean;
  field: Field;
  userId?: string;
  currentValue?: string;
  onClose: () => void;
}) {
  const [value, setValue] = useState("");
  const [reason, setReason] = useState("");
  const [changeEmail, { isLoading: emailLoading }] =
    useChangeUserEmailMutation();
  const [changePhone, { isLoading: phoneLoading }] =
    useChangeUserPhoneMutation();

  const isEmail = field === "email";

  const handleClose = () => {
    setValue("");
    setReason("");
    onClose();
  };

  const handleSubmit = async () => {
    const newValue = value.trim();
    if (!newValue) {
      toast.error(`Please enter the new ${isEmail ? "email" : "phone number"}`);
      return;
    }
    if (!isEmail && !/^\+\d{6,15}$/.test(newValue.replace(/[\s-]/g, ""))) {
      toast.error("Use international format, e.g. +447700900123");
      return;
    }
    try {
      const res = isEmail
        ? await changeEmail({
            id: userId,
            email: newValue,
            reason: reason.trim(),
          }).unwrap()
        : await changePhone({
            id: userId,
            phoneNumber: newValue.replace(/[\s-]/g, ""),
            reason: reason.trim(),
          }).unwrap();

      toast.success(
        res?.message ||
          `${isEmail ? "Email" : "Phone number"} updated successfully`,
      );
      if (isEmail) {
        toast("The user must log in again with the new email.", { icon: "ℹ️" });
      }
      handleClose();
    } catch (error) {
      // Backend messages: 409 taken, 400 social account/invalid, 403 admin account
      toast.error(getApiErrorMessage(error, "Failed to update"));
    }
  };

  return (
    <Modal
      centered
      destroyOnClose
      open={open}
      title={isEmail ? "Edit Email" : "Edit Phone Number"}
      onCancel={handleClose}
      onOk={handleSubmit}
      okText="Save"
      confirmLoading={emailLoading || phoneLoading}
    >
      <p className="mb-1 text-sm text-gray-500">Current</p>
      <p className="mb-4 font-medium">{currentValue || "—"}</p>

      <p className="mb-1 text-sm text-gray-500">
        New {isEmail ? "email" : "phone number (international format, +44…)"}
      </p>
      <Input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={isEmail ? "name@example.com" : "+447700900123"}
        type={isEmail ? "email" : "tel"}
        className="mb-4"
      />

      <p className="mb-1 text-sm text-gray-500">Reason (optional)</p>
      <Input.TextArea
        rows={3}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        maxLength={300}
        showCount
        placeholder="e.g. User typed the wrong email at sign-up"
      />
    </Modal>
  );
}
