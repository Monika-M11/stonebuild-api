"use client";

import { useForm, FormProvider, SubmitHandler } from "react-hook-form";
import { FormField } from "@/app/utils/dynamicField";
import { Button } from "@/components/ui/button";
import { postAPI } from "@/app/utils/api";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import ConfirmModal from "@/app/utils/confirmationModal";
import { PenIcon } from "lucide-react";

type LedgerType = {
  ID?: string;
  ledgerType: string;
  ledgerName: string;
  ledgerDescription?: string;
  status?: string;
};

export default function LedgerTypeForm() {
  const methods = useForm<LedgerType>({
    defaultValues: {
      ledgerType: "",
      ledgerName: "",
      ledgerDescription: "",
      status: "1",
    },
  });

  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [formData, setFormData] = useState<LedgerType | null>(null);
  const [ledgerList, setLedgerList] = useState<LedgerType[]>([]);
  const [filteredList, setFilteredList] = useState<LedgerType[]>([]);
  const [editId, setEditId] = useState<string | null>(null);
  const [selectedLedgerType, setSelectedLedgerType] = useState<string>("");

  const ledgerTypeOptions = [
    { label: "All Types", value: "" },
    { label: "Accounts Ledger", value: "accounts_ledger" },
    { label: "Expense Ledger", value: "expense_ledger" },
    { label: "Unit Ledger", value: "unit_ledger" },
    { label: "Contact Ledger", value: "contact_ledger" },
  ];

  // 🔹 Fetch Ledger List
  const fetchLedgerTypes = async (ledger_type: string = "") => {
    try {
      const payload = {
        data: {
          ledger_type: ledger_type || undefined, // send only if selected
        },
      };

      const res = await postAPI("LEDGER_LIST", payload, true); // or use correct endpoint key

      if (res.status === "success" && Array.isArray(res.data)) {
        setLedgerList(res.data);
        setFilteredList(res.data);
      } else {
        setLedgerList([]);
        setFilteredList([]);
      }
    } catch (err) {
      toast.error("Failed to load ledger types ");
      console.error(err);
    }
  };

  useEffect(() => {
    fetchLedgerTypes();
  }, []);

  // 🔹 Filter
  useEffect(() => {
    if (selectedLedgerType) {
      setFilteredList(
        ledgerList.filter((item) => item.ledgerType === selectedLedgerType)
      );
    } else {
      setFilteredList(ledgerList);
    }
  }, [selectedLedgerType, ledgerList]);

  // 🔹 Handle form submit
  const handleFormSubmit: SubmitHandler<LedgerType> = (data) => {
    setFormData(data);
    setShowConfirm(true);
  };

  // 🔹 Confirm Submit (Create / Update)
  const confirmSubmit = async () => {
    if (!formData) return;
    setLoading(true);

    try {
      const payload = {
        data: {
          ledgerType: formData.ledgerType,
          ledgerName: formData.ledgerName,
          ledgerDescription: formData.ledgerDescription || "",
        },
      };

      const res = await postAPI("NEW_LEDGER", payload, true);

      if (res.status === "success") {
        toast.success(
          editId ? "Ledger updated successfully" : "Ledger created successfully"
        );

        methods.reset();
        setEditId(null);
        fetchLedgerTypes(selectedLedgerType); // refresh list
      } else {
        toast.error(res.message || "Operation failed ");
      }
    } catch (err: any) {
      toast.error(err.message || "Something went wrong ");
    } finally {
      setLoading(false);
      setShowConfirm(false);
    }
  };

  // 🔹 Edit Handler
  const handleEdit = (item: LedgerType) => {
    methods.reset({
      ledgerType: item.ledgerType,
      ledgerName: item.ledgerName,
      ledgerDescription: item.ledgerDescription || "",
    });
    setEditId(item.ID || null);
  };

  const Row = ({
    label,
    children,
  }: {
    label: string;
    children: React.ReactNode;
  }) => (
    <div className="flex items-center justify-between gap-4">
      <label className="w-1/3 font-medium text-gray-700 text-[17px]">{label}</label>
      <div className="w-2/3">{children}</div>
    </div>
  );

  return (
    <FormProvider {...methods}>
      <div className="bg-white">
        <form
          onSubmit={methods.handleSubmit(handleFormSubmit)}
          className="flex flex-col pt-6 px-6"
        >
          <div className="space-y-4">
            <Row label="Ledger Type">
              <FormField
                type="typeahead"
                name="ledgerType"
                placeholder="Select ledger type"
                options={ledgerTypeOptions.slice(1)}
                validation={{ required: "Ledger type is required" }}
              />
            </Row>

            <Row label="Ledger Name">
              <FormField
                type="input"
                name="ledgerName"
                placeholder="Enter ledger name"
                validation={{ required: "Ledger name is required" }}
              />
            </Row>

            <Row label="Description">
              <FormField
                type="textarea"
                name="ledgerDescription"
                placeholder="Enter description (optional)"
              />
            </Row>

            <Row label="">
              <Button type="submit" disabled={loading} variant="default">
                {loading ? "Saving..." : editId ? "Update" : "Submit"}
              </Button>
            </Row>
          </div>
        </form>

        {/* Filter Section */}
        <div className="mt-5 px-6 flex items-center gap-4">
          <label className="font-medium text-gray-700">Filter by Type:</label>
          <select
            className="border rounded-md p-2 w-60"
            value={selectedLedgerType}
            onChange={(e) => setSelectedLedgerType(e.target.value)}
          >
            {ledgerTypeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Ledger List Table */}
        <div className="bg-white p-6">
          <div className="max-h-[calc(100vh-400px)] overflow-y-auto border rounded-lg">
            <table className="table-default w-full">
              <thead className="sticky top-0 z-10 bg-white">
                <tr>
                  <th className="text-center">#</th>
                  <th className="text-left">Ledger Type</th>
                  <th className="text-left">Ledger Name</th>
                  <th className="text-left">Description</th>
                  <th className="text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredList.length > 0 ? (
                  filteredList.map((item, index) => (
                    <tr key={item.ID} className="border-t hover:bg-gray-50">
                      <td className="text-center">{index + 1}</td>
                      <td>
                        {ledgerTypeOptions.find(
                          (opt) => opt.value === item.ledgerType
                        )?.label || item.ledgerType}
                      </td>
                      <td>{item.ledgerName}</td>
                      <td className="text-sm text-gray-600">{item.ledgerDescription}</td>
                      <td className="text-center">
                        <span
                          className="cursor-pointer text-[#103BB5] hover:underline"
                          onClick={() => handleEdit(item)}
                        >
                          <PenIcon size={14} className="inline-block mr-1" />
                          Edit
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center p-8 text-gray-500">
                      No Ledger Types Found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmModal
        open={showConfirm}
        onCancel={() => setShowConfirm(false)}
        onConfirm={confirmSubmit}
        loading={loading}
        title="Confirm Submission"
        message={
          editId
            ? "Are you sure you want to update this ledger?"
            : "Are you sure you want to add this ledger?"
        }
      />
    </FormProvider>
  );
}