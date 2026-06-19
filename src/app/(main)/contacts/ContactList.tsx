// "use client";
// import { useEffect, useState, useCallback, useRef } from "react";
// import { postAPI } from "@/app/utils/api";
// import { Button } from "@/components/ui/button";
// import toast from "react-hot-toast";
// import { usePathname, useRouter } from "next/navigation";

// type Contact = {
//   id: string;
//   full_name: string;
//   phone: string;
//   email: string;
//   bank_name: string;
//   state: string | number;
//   pincode: string | number;
//   address: string;
//   created_at: string;
//   status: string | number;
//   ifsc: string;
// };

// export default function ContactList() {
//   const router = useRouter();
//   const pathname = usePathname();
//   const [contactList, setContactList] = useState<Contact[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [fetchingMore, setFetchingMore] = useState(false);
//   const [page, setPage] = useState(1);
//   const [hasMore, setHasMore] = useState(true);

//   const observer = useRef<IntersectionObserver | null>(null);
//   const PAGE_SIZE = 10;

//   const fetchContacts = async (pageNo: number, reset = false) => {
//     try {
//       reset ? setLoading(true) : setFetchingMore(true);
//       const res = await postAPI("CONTACT_LIST", {
//   data: { page: pageNo, count: PAGE_SIZE }
// }, true);

//       if (res?.status === "success" && Array.isArray(res.data?.contacts)) {
//         const contacts = res.data.contacts;
//         if (reset) {
//           setContactList(contacts);
//         } else {
//           setContactList((prev) => [...prev, ...contacts]);
//         }
//         setHasMore(contacts.length === PAGE_SIZE);
//       } else {
//         setHasMore(false);
//       }
//     } catch (err) {
//       toast.error("Failed to fetch contacts ❌");
//       setHasMore(false);
//     } finally {
//       setLoading(false);
//       setFetchingMore(false);
//     }
//   };

//   // Initial Load
//   useEffect(() => {
//     fetchContacts(1, true);
//   }, []);

//   // Infinite Scroll
//   const lastRowRef = useCallback(
//     (node: HTMLElement | null) => {
//       if (fetchingMore || loading || !hasMore) return;

//       if (observer.current) observer.current.disconnect();

//       observer.current = new IntersectionObserver((entries) => {
//         if (entries[0].isIntersecting && hasMore && !loading && !fetchingMore) {
//           const nextPage = page + 1;
//           setPage(nextPage);
//           fetchContacts(nextPage);
//         }
//       });

//       if (node) observer.current.observe(node);
//     },
//     [page, hasMore, loading, fetchingMore]
//   );

//   const handleRefresh = () => {
//     setPage(1);
//     setHasMore(true);
//     setContactList([]);
//     fetchContacts(1, true);
//   };

//   const handleEdit = (id: string) => {
//     router.push(`${pathname}?edit-id=${id}`);
//   };

//   const handleStatusToggle = async (
//     contact_id: string,
//     currentStatus: string | number
//   ) => {
//     const newStatus = Number(currentStatus) === 1 ? 0 : 1;
//     try {
//       const res = await postAPI("UPDATE_CONTACT_STATUS", {
//   data: { contact_id, status: newStatus }
// }, true);
//       if (res.status === "success") {
//         setContactList((prev) =>
//           prev.map((item) =>
//             item.id === contact_id ? { ...item, status: newStatus } : item
//           )
//         );
//         toast.success("Status updated ✔");
//       } else {
//         toast.error(res.message || "Failed ❌");
//       }
//     } catch (err: any) {
//       toast.error(err.message || "Error ❌");
//     }
//   };

//   return (
//     <div className="bg-white">
//       {/* HEADER */}
//       <div className="flex justify-between items-center mb-4">
//         <Button onClick={handleRefresh} disabled={loading || fetchingMore}>
//           {loading ? "Refreshing..." : "↻ Refresh"}
//         </Button>
//       </div>

//       {/* TABLE */}
//       <div className="max-h-[calc(100vh-230px)] overflow-y-auto border rounded-lg">
//         <table className="table-default w-full">
//           <thead className="sticky top-0 bg-white z-10">
//             <tr>
//               <th className="text-center">S.no</th>
//               <th>Full Name</th>
//               <th>Phone</th>
//               <th>Email</th>
//               <th>Address</th>
//               <th className="text-center">Pincode</th>
//               <th>State</th>
//               <th>Status</th>
//               <th className="text-center">Created At</th>
//             </tr>
//           </thead>
//           <tbody>
//             {contactList.map((item, idx) => {
//               const isLast = idx === contactList.length - 1;
//               return (
//                 <tr
//                   key={`${item.id}-${idx}`}
//                   ref={isLast ? lastRowRef : null}
//                   className="border-b"
//                 >
//                   <td className="text-center">{idx + 1}</td>
//                   <td
//                     className="cursor-pointer hover:text-[#103BB5]"
//                     onClick={() => handleEdit(item.id)}
//                   >
//                     {item.full_name}
//                   </td>
//                   <td>{item.phone}</td>
//                   <td>{item.email}</td>
//                   <td>{item.address}</td>
//                   <td className="text-center">{item.pincode}</td>
//                   <td>{item.state}</td>
//                   <td className="text-center">
//                     <button
//                       onClick={() => handleStatusToggle(item.id, item.status)}
//                       className={`relative inline-flex h-5 w-10 items-center rounded-full transition ${
//                         Number(item.status) === 1 ? "bg-[#103BB5]" : "bg-gray-300"
//                       }`}
//                     >
//                       <span
//                         className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
//                           Number(item.status) === 1 ? "translate-x-5" : "translate-x-1"
//                         }`}
//                       />
//                     </button>
//                   </td>
//                   <td className="text-center">
//                     {new Date(item.created_at).toLocaleDateString("en-GB")}
//                   </td>
//                 </tr>
//               );
//             })}
//           </tbody>
//         </table>

//         {fetchingMore && (
//           <div className="p-3 text-center text-sm text-gray-600">Loading more...</div>
//         )}
//         {!hasMore && contactList.length > 0 && (
//           <div className="p-3 text-center text-sm text-gray-600">No more contacts</div>
//         )}
//       </div>
//     </div>
//   );
// }




"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { useRouter, usePathname } from "next/navigation";
import { Filter, X, RefreshCw } from "lucide-react";
import { Toaster } from "@/components/ui/toaster";

type Contact = {
  id: string;
  full_name: string;
  phone: string;
  email: string;
  bank_name: string;
  state: string;
  pincode: string;
  address: string;
  created_at: string;
  status: number;
  ifsc: string;
};

const dummyContacts: Contact[] = [
  { id: "1", full_name: "Ramesh Kumar", phone: "9876543210", email: "ramesh@email.com", bank_name: "SBI", state: "Tamil Nadu", pincode: "600001", address: "123 MG Road, Chennai", created_at: "2025-06-01", status: 1, ifsc: "SBIN0001234" },
  { id: "2", full_name: "Priya Sharma", phone: "9123456789", email: "priya@email.com", bank_name: "HDFC", state: "Karnataka", pincode: "560001", address: "45 Brigade Road, Bangalore", created_at: "2025-06-02", status: 1, ifsc: "HDFC0005678" },
  { id: "3", full_name: "Suresh Babu", phone: "9988776655", email: "suresh@email.com", bank_name: "ICICI", state: "Tamil Nadu", pincode: "600028", address: "78 Anna Nagar, Chennai", created_at: "2025-06-03", status: 0, ifsc: "ICIC0009876" },
  { id: "4", full_name: "Lakshmi Narayanan", phone: "9871234567", email: "lakshmi@email.com", bank_name: "Axis Bank", state: "Tamil Nadu", pincode: "600002", address: "22 Nungambakkam", created_at: "2025-06-04", status: 1, ifsc: "AXSB0001122" },
  { id: "5", full_name: "Vijay Kumar", phone: "9345678901", email: "vijay@email.com", bank_name: "Canara Bank", state: "Kerala", pincode: "695001", address: "Kochi Junction", created_at: "2025-06-05", status: 1, ifsc: "CNRB0003344" },
  { id: "6", full_name: "Anitha Reddy", phone: "9178901234", email: "anitha@email.com", bank_name: "Kotak", state: "Andhra Pradesh", pincode: "500001", address: "Hyderabad", created_at: "2025-06-06", status: 0, ifsc: "KKBK0005566" },
  { id: "7", full_name: "Manoj Patel", phone: "9823456789", email: "manoj@email.com", bank_name: "SBI", state: "Gujarat", pincode: "380001", address: "Ahmedabad", created_at: "2025-06-07", status: 1, ifsc: "SBIN0007788" },
  { id: "8", full_name: "Geetha Menon", phone: "9898765432", email: "geetha@email.com", bank_name: "HDFC", state: "Tamil Nadu", pincode: "600015", address: "T Nagar, Chennai", created_at: "2025-06-08", status: 1, ifsc: "HDFC0009900" },
  { id: "9", full_name: "Karthik Raj", phone: "9012345678", email: "karthik@email.com", bank_name: "ICICI", state: "Tamil Nadu", pincode: "600040", address: "Anna Nagar West", created_at: "2025-06-09", status: 1, ifsc: "ICIC0001122" },
  { id: "10", full_name: "Divya Nair", phone: "9567890123", email: "divya@email.com", bank_name: "Federal Bank", state: "Kerala", pincode: "682001", address: "Ernakulam", created_at: "2025-06-10", status: 0, ifsc: "FDRL0003344" },
  { id: "11", full_name: "Arjun Singh", phone: "9876540987", email: "arjun@email.com", bank_name: "Axis", state: "Maharashtra", pincode: "400001", address: "Mumbai", created_at: "2025-06-11", status: 1, ifsc: "AXSB0005566" },
  { id: "12", full_name: "Meena Kumari", phone: "9123459876", email: "meena@email.com", bank_name: "SBI", state: "Tamil Nadu", pincode: "600033", address: "Mylapore", created_at: "2025-06-12", status: 1, ifsc: "SBIN0007788" },
  { id: "13", full_name: "Rahul Sharma", phone: "9988771122", email: "rahul@email.com", bank_name: "HDFC", state: "Delhi", pincode: "110001", address: "Connaught Place", created_at: "2025-06-13", status: 0, ifsc: "HDFC0009900" },
  { id: "14", full_name: "Sneha Iyer", phone: "9345678901", email: "sneha@email.com", bank_name: "Canara", state: "Tamil Nadu", pincode: "600018", address: "Adyar", created_at: "2025-06-14", status: 1, ifsc: "CNRB0001122" },
  { id: "15", full_name: "Prakash Rao", phone: "9871234560", email: "prakash@email.com", bank_name: "Kotak", state: "Telangana", pincode: "500082", address: "Banjara Hills", created_at: "2025-06-15", status: 1, ifsc: "KKBK0003344" },
     { id: "16", full_name: "Ramesh Kumar", phone: "9876543210", email: "ramesh@email.com", bank_name: "SBI", state: "Tamil Nadu", pincode: "600001", address: "123 MG Road, Chennai", created_at: "2025-06-01", status: 1, ifsc: "SBIN0001234" },
  { id: "17", full_name: "Priya Sharma", phone: "9123456789", email: "priya@email.com", bank_name: "HDFC", state: "Karnataka", pincode: "560001", address: "45 Brigade Road, Bangalore", created_at: "2025-06-02", status: 1, ifsc: "HDFC0005678" },
  { id: "18", full_name: "Suresh Babu", phone: "9988776655", email: "suresh@email.com", bank_name: "ICICI", state: "Tamil Nadu", pincode: "600028", address: "78 Anna Nagar, Chennai", created_at: "2025-06-03", status: 0, ifsc: "ICIC0009876" },
  { id: "19", full_name: "Lakshmi Narayanan", phone: "9871234567", email: "lakshmi@email.com", bank_name: "Axis Bank", state: "Tamil Nadu", pincode: "600002", address: "22 Nungambakkam", created_at: "2025-06-04", status: 1, ifsc: "AXSB0001122" },
  { id: "20", full_name: "Vijay Kumar", phone: "9345678901", email: "vijay@email.com", bank_name: "Canara Bank", state: "Kerala", pincode: "695001", address: "Kochi Junction", created_at: "2025-06-05", status: 1, ifsc: "CNRB0003344" },
  { id: "21", full_name: "Anitha Reddy", phone: "9178901234", email: "anitha@email.com", bank_name: "Kotak", state: "Andhra Pradesh", pincode: "500001", address: "Hyderabad", created_at: "2025-06-06", status: 0, ifsc: "KKBK0005566" },
  { id: "22", full_name: "Manoj Patel", phone: "9823456789", email: "manoj@email.com", bank_name: "SBI", state: "Gujarat", pincode: "380001", address: "Ahmedabad", created_at: "2025-06-07", status: 1, ifsc: "SBIN0007788" },
  { id: "23", full_name: "Geetha Menon", phone: "9898765432", email: "geetha@email.com", bank_name: "HDFC", state: "Tamil Nadu", pincode: "600015", address: "T Nagar, Chennai", created_at: "2025-06-08", status: 1, ifsc: "HDFC0009900" },
  { id: "24", full_name: "Karthik Raj", phone: "9012345678", email: "karthik@email.com", bank_name: "ICICI", state: "Tamil Nadu", pincode: "600040", address: "Anna Nagar West", created_at: "2025-06-09", status: 1, ifsc: "ICIC0001122" },
  { id: "25", full_name: "Divya Nair", phone: "9567890123", email: "divya@email.com", bank_name: "Federal Bank", state: "Kerala", pincode: "682001", address: "Ernakulam", created_at: "2025-06-10", status: 0, ifsc: "FDRL0003344" },
  { id:  "26", full_name: "Arjun Singh", phone: "9876540987", email: "arjun@email.com", bank_name: "Axis", state: "Maharashtra", pincode: "400001", address: "Mumbai", created_at: "2025-06-11", status: 1, ifsc: "AXSB0005566" },
  { id: "27", full_name: "Meena Kumari", phone: "9123459876", email: "meena@email.com", bank_name: "SBI", state: "Tamil Nadu", pincode: "600033", address: "Mylapore", created_at: "2025-06-12", status: 1, ifsc: "SBIN0007788" },
  { id: "28", full_name: "Rahul Sharma", phone: "9988771122", email: "rahul@email.com", bank_name: "HDFC", state: "Delhi", pincode: "110001", address: "Connaught Place", created_at: "2025-06-13", status: 0, ifsc: "HDFC0009900" },
  { id: "29", full_name: "Sneha Iyer", phone: "9345678901", email: "sneha@email.com", bank_name: "Canara", state: "Tamil Nadu", pincode: "600018", address: "Adyar", created_at: "2025-06-14", status: 1, ifsc: "CNRB0001122" },
  { id: "20", full_name: "Prakash Rao", phone: "9871234560", email: "prakash@email.com", bank_name: "Kotak", state: "Telangana", pincode: "500082", address: "Banjara Hills", created_at: "2025-06-15", status: 1, ifsc: "KKBK0003344" },


];



export default function ContactList() {
  const router = useRouter();
  const pathname = usePathname();

  const [contactList, setContactList] = useState<Contact[]>(dummyContacts);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Filter States
  const [searchTerm, setSearchTerm] = useState("");
  const [showActive, setShowActive] = useState(true);
  const [showInactive, setShowInactive] = useState(true);
  const [selectedState, setSelectedState] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // Custom Toast
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  };

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => {
      setContactList(dummyContacts);
      showToast("Refreshed successfully");
      setLoading(false);
    }, 600);
  };

  const handleEdit = (id: string) => {
    router.push(`${pathname}?edit-id=${id}`);
  };

  const handleStatusToggle = (contact_id: string) => {
    setContactList((prev) =>
      prev.map((item) =>
        item.id === contact_id
          ? { ...item, status: item.status === 1 ? 0 : 1 }
          : item
      )
    );
    showToast("Status updated");
  };

  // Real-time Filter Logic
  const filteredContacts = useMemo(() => {
    return contactList.filter((item) => {
      // Search Filter
      const matchesSearch =
        !searchTerm ||
        item.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.phone.includes(searchTerm) ||
        item.email.toLowerCase().includes(searchTerm.toLowerCase());

      // Status Filter
      const matchesStatus =
        (showActive && item.status === 1) || (showInactive && item.status === 0);

      // State Filter
      const matchesState = !selectedState || item.state === selectedState;

      // Date Range Filter
      let matchesDate = true;
      if (dateFrom || dateTo) {
        const itemDate = new Date(item.created_at);
        if (dateFrom) {
          const fromDate = new Date(dateFrom);
          matchesDate = matchesDate && itemDate >= fromDate;
        }
        if (dateTo) {
          const toDate = new Date(dateTo);
          toDate.setHours(23, 59, 59);
          matchesDate = matchesDate && itemDate <= toDate;
        }
      }

      return matchesSearch && matchesStatus && matchesState && matchesDate;
    });
  }, [contactList, searchTerm, showActive, showInactive, selectedState, dateFrom, dateTo]);

  const handleClearFilters = () => {
    setSearchTerm("");
    setShowActive(true);
    setShowInactive(true);
    setSelectedState("");
    setDateFrom("");
    setDateTo("");
    showToast("Filters cleared");
    setShowFilters(false);
  };

  const handleApplyFilters = () => {
    showToast("Filters applied successfully");
    setShowFilters(false);
  };

  return (
    <>
      {toast && (
        <Toaster
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <div className="bg-white">
        {/* HEADER */}
        <div className="flex justify-end items-center gap-3 mb-6 pr-4">
          <Button
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-2 bg-[#103BB5] hover:bg-[#0f2e8a] text-white"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            {loading ? "Refreshing..." : "Refresh"}
          </Button>

          <Button
            onClick={() => setShowFilters(true)}
            className="flex items-center gap-2 bg-[#103BB5] hover:bg-[#0f2e8a] text-white px-3"
          >
            <Filter className="h-4 w-4" />
          </Button>
        </div>

        {/* TABLE */}
        <div className="max-h-[calc(100vh-230px)] overflow-y-auto border rounded-lg">
          <table className="table-default w-full">
            <thead className="sticky top-0 bg-white z-10">
              <tr>
                <th className="text-center">S.no</th>
                <th>Full Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Address</th>
                <th className="text-center">Pincode</th>
                <th>State</th>
                <th>Status</th>
                <th className="text-center">Created At</th>
              </tr>
            </thead>

            <tbody>
              {filteredContacts.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center py-8 text-gray-500">
                    No contacts found matching your filters
                  </td>
                </tr>
              )}

              {filteredContacts.map((item, idx) => (
                <tr key={item.id} className="border-b hover:bg-gray-50">
                  <td className="text-center">{idx + 1}</td>
                  <td
                    className="cursor-pointer hover:text-[#103BB5] font-medium"
                    onClick={() => handleEdit(item.id)}
                  >
                    {item.full_name}
                  </td>
                  <td>{item.phone}</td>
                  <td>{item.email}</td>
                  <td className="max-w-xs truncate">{item.address}</td>
                  <td className="text-center">{item.pincode}</td>
                  <td>{item.state}</td>

                  <td className="text-center">
                    <button
                      onClick={() => handleStatusToggle(item.id)}
                      className={`relative inline-flex h-5 w-10 items-center rounded-full transition ${
                        item.status === 1 ? "bg-[#103BB5]" : "bg-gray-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                          item.status === 1 ? "translate-x-5" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </td>

                  <td className="text-center">
                    {new Date(item.created_at).toLocaleDateString("en-GB")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* FILTER DRAWER */}
        {showFilters && (
          <>
            <div className="fixed inset-0 bg-black/60 z-50" onClick={() => setShowFilters(false)} />
            <div className="fixed right-0 top-0 bottom-0 w-80 bg-white shadow-2xl z-50 overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold">Filters</h2>
                  <Button variant="ghost" size="icon" onClick={() => setShowFilters(false)}>
                    <X className="h-5 w-5" />
                  </Button>
                </div>

                <div className="space-y-6">
                  {/* Search */}
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Search by Name / Phone / Email</label>
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Type to search..."
                      className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#103BB5]"
                    />
                  </div>

                  {/* Status */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">Status</label>
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={showActive}
                          onChange={(e) => setShowActive(e.target.checked)}
                          className="w-4 h-4"
                        />
                        <span>Active</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={showInactive}
                          onChange={(e) => setShowInactive(e.target.checked)}
                          className="w-4 h-4"
                        />
                        <span>Inactive</span>
                      </label>
                    </div>
                  </div>

                  {/* State */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">State</label>
                    <select
                      value={selectedState}
                      onChange={(e) => setSelectedState(e.target.value)}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                    >
                      <option value="">All States</option>
                      <option value="Tamil Nadu">Tamil Nadu</option>
                      <option value="Karnataka">Karnataka</option>
                      <option value="Kerala">Kerala</option>
                      <option value="Andhra Pradesh">Andhra Pradesh</option>
                      <option value="Gujarat">Gujarat</option>
                      <option value="Maharashtra">Maharashtra</option>
                      <option value="Delhi">Delhi</option>
                      <option value="Telangana">Telangana</option>
                    </select>
                  </div>

                  {/* Date Range */}
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Created Date Range</label>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="date"
                        value={dateFrom}
                        onChange={(e) => setDateFrom(e.target.value)}
                        className="w-full border rounded-md px-3 py-2 text-sm"
                      />
                      <input
                        type="date"
                        value={dateTo}
                        onChange={(e) => setDateTo(e.target.value)}
                        className="w-full border rounded-md px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={handleClearFilters}>
                    Clear
                  </Button>
                  <Button
                    className="flex-1 bg-[#103BB5] hover:bg-[#0f2e8a]"
                    onClick={handleApplyFilters}
                  >
                    Apply Filters
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}