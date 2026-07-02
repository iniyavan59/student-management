import { useEffect, useMemo, useState } from "react";
import "./App.css";

const STORAGE_KEY = "student-attendance-records";

const initialStudents = [
  { id: "STU001", name: "Aarav Sharma", department: "Computer Science", status: "Present" },
  { id: "STU002", name: "Meera Nair", department: "Commerce", status: "Absent" },
  { id: "STU003", name: "Rahul Verma", department: "Mechanical", status: "Present" },
];

const emptyForm = {
  id: "",
  name: "",
  department: "",
  status: "Present",
};

function App() {
  const [students, setStudents] = useState(() => {
    const savedStudents = localStorage.getItem(STORAGE_KEY);
    return savedStudents ? JSON.parse(savedStudents) : initialStudents;
  });
  const [formData, setFormData] = useState(emptyForm);
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  }, [students]);

  const summary = useMemo(() => {
    const total = students.length;
    const present = students.filter((student) => student.status === "Present").length;
    const absent = students.filter((student) => student.status === "Absent").length;
    const departments = new Set(students.map((student) => student.department)).size;

    return { total, present, absent, departments };
  }, [students]);

  const filteredStudents = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();

    return students.filter((student) => {
      const matchesStatus = statusFilter === "All" || student.status === statusFilter;
      const matchesSearch =
        student.id.toLowerCase().includes(normalizedSearch) ||
        student.name.toLowerCase().includes(normalizedSearch) ||
        student.department.toLowerCase().includes(normalizedSearch);

      return matchesStatus && matchesSearch;
    });
  }, [searchText, statusFilter, students]);

  function handleInputChange(event) {
    const { name, value } = event.target;
    setFormData((currentData) => ({ ...currentData, [name]: value }));
    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    const student = {
      id: formData.id.trim().toUpperCase(),
      name: formData.name.trim(),
      department: formData.department.trim(),
      status: formData.status,
    };

    if (!student.id || !student.name || !student.department) {
      setError("Please enter student ID, name, and department.");
      return;
    }

    const duplicateId = students.some(
      (existingStudent) => existingStudent.id === student.id && existingStudent.id !== editingId,
    );

    if (duplicateId) {
      setError("A student with this ID already exists.");
      return;
    }

    if (editingId) {
      setStudents((currentStudents) =>
        currentStudents.map((currentStudent) =>
          currentStudent.id === editingId ? student : currentStudent,
        ),
      );
    } else {
      setStudents((currentStudents) => [student, ...currentStudents]);
    }

    setFormData(emptyForm);
    setEditingId(null);
    setError("");
  }

  function updateAttendance(studentId, status) {
    setStudents((currentStudents) =>
      currentStudents.map((student) => (student.id === studentId ? { ...student, status } : student)),
    );
  }

  function startEditing(student) {
    setEditingId(student.id);
    setFormData(student);
    setError("");
  }

  function deleteStudent(studentId) {
    setStudents((currentStudents) => currentStudents.filter((student) => student.id !== studentId));

    if (editingId === studentId) {
      setEditingId(null);
      setFormData(emptyForm);
    }
  }

  function resetForm() {
    setFormData(emptyForm);
    setEditingId(null);
    setError("");
  }

  return (
    <main className="app">
      <section className="hero">
        <div>
          <p className="eyebrow">Attendance dashboard</p>
          <h1>Student Management System</h1>
          <p className="hero-copy">
            Add students, track department details, and mark daily attendance from one clean workspace.
          </p>
        </div>
      </section>

      <section className="dashboard" aria-label="Attendance summary">
        <article className="metric-card">
          <span>Total Students</span>
          <strong>{summary.total}</strong>
        </article>
        <article className="metric-card success">
          <span>Present</span>
          <strong>{summary.present}</strong>
        </article>
        <article className="metric-card danger">
          <span>Absent</span>
          <strong>{summary.absent}</strong>
        </article>
        <article className="metric-card">
          <span>Departments</span>
          <strong>{summary.departments}</strong>
        </article>
      </section>

      <section className="workspace">
        <form className="student-form" onSubmit={handleSubmit}>
          <div className="section-heading">
            <p className="eyebrow">{editingId ? "Update record" : "New student"}</p>
            <h2>{editingId ? "Edit Student" : "Add Student"}</h2>
          </div>

          <label>
            Student ID
            <input
              name="id"
              placeholder="STU004"
              type="text"
              value={formData.id}
              onChange={handleInputChange}
            />
          </label>

          <label>
            Student Name
            <input
              name="name"
              placeholder="Enter full name"
              type="text"
              value={formData.name}
              onChange={handleInputChange}
            />
          </label>

          <label>
            Department
            <input
              name="department"
              placeholder="Computer Science"
              type="text"
              value={formData.department}
              onChange={handleInputChange}
            />
          </label>

          <label>
            Attendance
            <select name="status" value={formData.status} onChange={handleInputChange}>
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
            </select>
          </label>

          {error && <p className="form-error">{error}</p>}

          <div className="form-actions">
            <button type="submit">{editingId ? "Save Changes" : "Add Student"}</button>
            <button className="secondary-button" type="button" onClick={resetForm}>
              Clear
            </button>
          </div>
        </form>

        <section className="records-panel">
          <div className="panel-top">
            <div className="section-heading">
              <p className="eyebrow">Student records</p>
              <h2>Attendance List</h2>
            </div>

            <div className="filters">
              <input
                aria-label="Search students"
                placeholder="Search by ID, name, or department"
                type="search"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
              />
              <select
                aria-label="Filter attendance status"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
              </select>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Attendance</th>
                  <th>Manage</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>{student.id}</td>
                    <td>{student.name}</td>
                    <td>{student.department}</td>
                    <td>
                      <span className={`status-pill ${student.status.toLowerCase()}`}>
                        {student.status}
                      </span>
                    </td>
                    <td>
                      <div className="attendance-actions">
                        <button
                          className="present-button"
                          type="button"
                          onClick={() => updateAttendance(student.id, "Present")}
                        >
                          Present
                        </button>
                        <button
                          className="absent-button"
                          type="button"
                          onClick={() => updateAttendance(student.id, "Absent")}
                        >
                          Absent
                        </button>
                      </div>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button type="button" onClick={() => startEditing(student)}>
                          Edit
                        </button>
                        <button type="button" onClick={() => deleteStudent(student.id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredStudents.length === 0 && (
              <div className="empty-state">
                <h3>No student records found</h3>
                <p>Try changing the search or add a new student record.</p>
              </div>
            )}
          </div>
        </section>
      </section>
    </main>
  );
}

export default App;
