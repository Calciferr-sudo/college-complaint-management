export type ComplaintStatus = "Pending" | "In Progress" | "Resolved";
export type ComplaintCategory =
  | "Classroom" | "Laboratory" | "Hostel" | "Internet"
  | "Library" | "Washroom" | "Transport" | "Other";

export interface Complaint {
  _id: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  location: string;
  status: ComplaintStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ComplaintInput {
  title: string;
  description: string;
  category: ComplaintCategory;
  location: string;
  status?: ComplaintStatus;
}
