import { useEffect, useState } from "react";
import type { Complaint, ComplaintCategory, ComplaintInput, ComplaintStatus } from "../types/complaint";
import { X } from "lucide-react";

const categories: ComplaintCategory[] = ["Classroom", "Laboratory", "Hostel", "Internet", "Library", "Washroom", "Transport", "Other"];
const statuses: ComplaintStatus[] = ["Pending", "In Progress", "Resolved"];

interface Props {
  initial?: Complaint | null;
  onClose: () => void;
  onSave: (data: ComplaintInput) => Promise<void>;
}

export default function ComplaintForm({ initial, onClose, onSave }: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<ComplaintCategory>("Classroom");
  const [location, setLocation] = useState("");
  const [status, setStatus] = useState<ComplaintStatus>("Pending");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initial) {
      setTitle(initial.title);
      setDescription(initial.description);
      setCategory(initial.category);
      setLocation(initial.location || "");
      setStatus(initial.status);
    }
  }, [initial]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim() || !description.trim()) {
      setError("Please enter both a complaint title and description.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave({ title: title.trim(), description: description.trim(), category, location: location.trim(), status });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save complaint");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop-custom" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="form-modal">
        <div className="modal-heading">
          <div><span className="eyebrow">CAMPUSCARE</span><h2>{initial ? "Update complaint" : "Submit a complaint"}</h2><p>Provide the details so the concern can be tracked.</p></div>
          <button className="icon-button" onClick={onClose} aria-label="Close form"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          {error && <div className="alert alert-danger py-2">{error}</div>}
          <label className="form-label">Complaint title <span className="required">*</span></label>
          <input className="form-control field-control" maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Projector not working" required />
          <div className="row g-3 mt-1">
            <div className="col-sm-6">
              <label className="form-label">Category <span className="required">*</span></label>
              <select className="form-select field-control" value={category} onChange={(e) => setCategory(e.target.value as ComplaintCategory)}>
                {categories.map((item) => <option key={item}>{item}</option>)}
              </select>
            </div>
            <div className="col-sm-6">
              <label className="form-label">Location</label>
              <input className="form-control field-control" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Block A, Room 204" />
            </div>
          </div>
          <label className="form-label mt-3">Description <span className="required">*</span></label>
          <textarea className="form-control field-control" rows={4} maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Explain the issue in detail..." required />
          {initial && <>
            <label className="form-label mt-3">Status</label>
            <select className="form-select field-control" value={status} onChange={(e) => setStatus(e.target.value as ComplaintStatus)}>
              {statuses.map((item) => <option key={item}>{item}</option>)}
            </select>
          </>}
          <div className="modal-actions">
            <button type="button" className="btn btn-light cancel-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary primary-button" disabled={saving}>{saving ? "Saving..." : initial ? "Save changes" : "Submit complaint"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
