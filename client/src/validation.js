export function validateDocumentRequest(data, isUpdate = false) {
  const errors = {};

  if (!isUpdate && !data.resident_id) {
    errors.resident_id = "Resident is required";
  }
  if (!isUpdate && !data.doctype_id) {
    errors.doctype_id = "Document type is required";
  }
  if (!isUpdate && !data.official_id) {
    errors.official_id = "Official is required";
  }
  if (!data.purpose || data.purpose.trim() === "") {
    errors.purpose = "Purpose is required";
  }
  if (data.purpose && data.purpose.length > 100) {
    errors.purpose = "Purpose must be 100 characters or less";
  }
  if (!isUpdate && !data.requested_at) {
    errors.requested_at = "Request date is required";
  }
  if (data.amount_paid === undefined || data.amount_paid === null || data.amount_paid === "") {
    errors.amount_paid = "Amount paid is required";
  }
  if (data.amount_paid !== undefined && data.amount_paid < 0) {
    errors.amount_paid = "Amount paid cannot be negative";
  }
  if (data.released_at && data.requested_at && new Date(data.released_at) < new Date(data.requested_at)) {
    errors.released_at = "Release date cannot be before request date";
  }

  return errors;
}
