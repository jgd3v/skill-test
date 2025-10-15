const asyncHandler = require("express-async-handler");
const {
  getAllStudents,
  addNewStudent,
  getStudentDetail,
  setStudentStatus,
  updateStudent,
} = require("./students-service");
const { ApiError } = require("../../utils");

const validateRequiredFields = (fields, data) => {
  for (const field of fields) {
    if (!data[field]) {
      return `'${field}' is required.`;
    }
  }
  return null;
};

const handleGetAllStudents = asyncHandler(async (req, res) => {
  const students = await getAllStudents({
    search: req.query.search || "",
    page: parseInt(req.query.page) || 1,
    limit: parseInt(req.query.limit) || 10,
    sortBy: req.query.sortBy || "name",
    sortOrder: req.query.sortOrder || "ASC",
  });

  res.json({ students });
});

const handleAddStudent = asyncHandler(async (req, res) => {
  const { phone, dob, email } = req.body;

  const missingField = validateRequiredFields(["name", "email"], req.body);
  if (missingField) {
    throw new ApiError(400, missingField);
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, "Invalid email format");
  }

  if (phone && !/^\d{7,15}$/.test(phone)) {
    throw new ApiError(400, "Phone must contain only digits (7–15)");
  }

  if (dob && isNaN(Date.parse(dob))) {
    throw new ApiError(400, "Invalid date of birth format");
  }

  const { message } = await addNewStudent({
    phone,
    dob,
    ...req.body,
  });

  res.json({ message });
});

const handleGetStudentDetail = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!id || isNaN(parseInt(id))) {
    throw new ApiError(400, "Invalid student ID");
  }

  const student = await getStudentDetail(parseInt(id));
  res.json({ student });
});

const handleStudentStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!id || isNaN(parseInt(id))) {
    throw new ApiError(400, "Invalid student ID");
  }

  if (typeof status !== "boolean") {
    throw new ApiError(400, "Status is required");
  }

  const reviewerId = req.user?.id;
  if (!reviewerId) {
    throw new ApiError(401, "Reviewer ID invalid");
  }

  const { message } = await setStudentStatus({
    userId: parseInt(id),
    reviewerId,
    status: Boolean(status),
  });

  res.json({ message });
});

const handleUpdateStudent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { phone, dob } = req.body;

  if (!id || isNaN(parseInt(id))) {
    throw new ApiError(400, "Invalid student ID");
  }

  if (phone && !/^\d{7,15}$/.test(phone)) {
    throw new ApiError(400, "Phone must contain only digits (7–15)");
  }

  if (dob && isNaN(Date.parse(dob))) {
    throw new ApiError(400, "Invalid date of birth format");
  }

  const reviewerId = req.user?.id;
  if (!reviewerId) {
    throw new ApiError(401, "Reviewer ID invalid");
  }

  const { message } = await updateStudent({
    phone,
    dob,
    reviewerId,
    ...req.body,
  });

  res.json({ message });
});

module.exports = {
  handleGetAllStudents,
  handleGetStudentDetail,
  handleAddStudent,
  handleStudentStatus,
  handleUpdateStudent,
};
